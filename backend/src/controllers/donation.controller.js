
import mongoose from "mongoose";
import Post from "../models/Post.js";
import User from "../models/User.js";
import Donation from "../models/Donation.js";
import Withdrawal from "../models/Withdrawal.js";

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

export const getDonationSummary = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.user.id,
      type: "donation_request",
    }).select("_id title donationDetails status");

    const postIds = posts.map((post) => post._id);

    const donations = await Donation.aggregate([
      {
        $match: {
          "donationRequest.postId": { $in: postIds },
          paymentStatus: "Completed",
        },
      },
      {
        $group: {
          _id: "$donationRequest.postId",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const withdrawals = await Withdrawal.aggregate([
      {
        $match: {
          "donationRequest.postId": { $in: postIds },
          status: { $in: ["Pending", "Approved"] },
        },
      },
      {
        $group: {
          _id: "$donationRequest.postId",
          total: { $sum: "$amount" },
          pending: {
            $sum: {
              $cond: [{ $eq: ["$status", "Pending"] }, "$amount", 0],
            },
          },
          paid: {
            $sum: {
              $cond: [{ $eq: ["$status", "Approved"] }, "$amount", 0],
            },
          },
        },
      },
    ]);

    const donationMap = new Map(donations.map((item) => [String(item._id), item]));
    const withdrawalMap = new Map(
      withdrawals.map((item) => [String(item._id), item])
    );

    const requests = posts.map((post) => {
      const key = String(post._id);
      const donation = donationMap.get(key);
      const withdrawal = withdrawalMap.get(key);

      const raised = donation?.total || 0;
      const reserved = withdrawal?.pending || 0;
      const paid = withdrawal?.paid || 0;

      return {
        postId: post._id,
        title: post.title,
        status: post.status,
        goalAmount: post.donationDetails?.goalAmount || 0,
        raisedAmount: raised,
        donorCount: donation?.count || 0,
        reservedAmount: reserved,
        paidAmount: paid,
        availableBalance: Math.max(0, raised - reserved - paid),
      };
    });

    const totals = requests.reduce(
      (acc, item) => {
        acc.raised += item.raisedAmount;
        acc.reserved += item.reservedAmount;
        acc.paid += item.paidAmount;
        acc.available += item.availableBalance;
        return acc;
      },
      { raised: 0, reserved: 0, paid: 0, available: 0 }
    );

    return res.json({
      success: true,
      message: "Donation summary fetched successfully.",
      data: { requests, totals },
    });
  } catch (error) {
    console.error("Donation summary:", error);
    return fail(res, 500, "Unable to fetch donation summary.");
  }
};

export const getReceivedDonations = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const posts = await Post.find({
      author: req.user.id,
      type: "donation_request",
    }).select("_id");

    const postIds = posts.map((post) => post._id);
    const filter = {
      "donationRequest.postId": { $in: postIds },
      paymentStatus: "Completed",
    };

    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .sort({ paidAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Donation.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      message: "Donation records fetched successfully.",
      data: {
        donations,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Received donations:", error);
    return fail(res, 500, "Unable to fetch donation records.");
  }
};

export const getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id).lean();

    if (!donation) return fail(res, 404, "Donation not found.");

    const isAdmin = ["admin", "modaretor"].includes(req.user.role);
    const isOwner =
      String(donation.donationRequest.ownerId) === String(req.user.id);

    if (!isAdmin && !isOwner) return fail(res, 403, "Access denied.");

    return res.json({
      success: true,
      message: "Donation fetched successfully.",
      data: { donation },
    });
  } catch (error) {
    console.error("Donation detail:", error);
    return fail(res, 500, "Unable to fetch donation.");
  }
};

export const getAdminDonations = async (req, res) => {
  try {
    if (!["admin", "modaretor"].includes(req.user.role)) {
      return fail(res, 403, "Admin access required.");
    }

    const donations = await Donation.find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.json({
      success: true,
      message: "Admin donation records fetched successfully.",
      data: { donations },
    });
  } catch (error) {
    console.error("Admin donations:", error);
    return fail(res, 500, "Unable to fetch donation records.");
  }
};
