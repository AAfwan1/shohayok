
import mongoose from "mongoose";
import crypto from "node:crypto";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Donation from "../models/Donation.js";
import Withdrawal from "../models/Withdrawal.js";

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const makeId = () =>
  `WD-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

const createWithdrawalErrors = {
  DONATION_REQUEST_NOT_FOUND: {
    status: 404,
    message: "Your donation request was not found.",
  },
  DONATION_REQUEST_NOT_APPROVED: {
    status: 400,
    message: "Only approved donation requests can receive withdrawals.",
  },
  USER_NOT_FOUND: {
    status: 404,
    message: "User not found.",
  },
  INSUFFICIENT_BALANCE: {
    status: 400,
    message: "Withdrawal amount exceeds your available balance.",
  },
};

export const createWithdrawal = async (req, res) => {
  const {
    postId,
    amount,
    method,
    accountName,
    walletNumber,
    bankName,
    accountNumber,
    branchName,
    note,
  } = req.body || {};

  const value = Number(amount);

  if (!postId || !mongoose.isValidObjectId(postId)) {
    return fail(res, 400, "Select a valid donation request.");
  }

  if (!Number.isFinite(value) || value <= 0) {
    return fail(res, 400, "Enter a valid withdrawal amount.");
  }

  if (!["bkash", "nagad", "bank_transfer"].includes(method)) {
    return fail(res, 400, "Invalid withdrawal method.");
  }

  if (!accountName?.trim()) {
    return fail(res, 400, "Account holder name is required.");
  }

  if (
    ["bkash", "nagad"].includes(method) &&
    !walletNumber?.trim()
  ) {
    return fail(res, 400, "Wallet number is required.");
  }

  if (
    method === "bank_transfer" &&
    (!bankName?.trim() ||
      !accountNumber?.trim() ||
      !branchName?.trim())
  ) {
    return fail(res, 400, "Complete all bank account details.");
  }

  let session;

  try {
    session = await mongoose.startSession();

    let created;

    await session.withTransaction(async () => {
      const post = await Post.findOne({
        _id: postId,
        author: req.user.id,
        type: "donation_request",
      }).session(session);

      if (!post) {
        throw new Error("DONATION_REQUEST_NOT_FOUND");
      }

      if (String(post.status).toLowerCase() !== "approved") {
        throw new Error("DONATION_REQUEST_NOT_APPROVED");
      }

      // Serialize withdrawal requests for this post.
      // Concurrent transactions writing the same post will conflict.
      // MongoDB retries transient transaction conflicts automatically.
      await Post.updateOne(
        { _id: post._id },
        { $inc: { __v: 1 } },
        { session }
      );

      const user = await User.findById(req.user.id).session(session);

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      const donationResult = await Donation.aggregate([
        {
          $match: {
            "donationRequest.postId": post._id,
            paymentStatus: "Completed",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]).session(session);

      const withdrawalResult = await Withdrawal.aggregate([
        {
          $match: {
            "donationRequest.postId": post._id,
            status: { $in: ["Pending", "Approved"] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]).session(session);

      const raised = donationResult[0]?.total || 0;
      const reservedAndPaid = withdrawalResult[0]?.total || 0;
      const available = Math.max(0, raised - reservedAndPaid);

      if (value > available) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      const withdrawal = new Withdrawal({
        withdrawalId: makeId(),

        requester: {
          userId: user._id,
          name: user.fullName || "Unknown user",
          email: user.email || "",
          phone: user.phone || "",
        },

        donationRequest: {
          postId: post._id,
          title: post.title,
          goalAmount: post.donationDetails?.goalAmount || 0,
        },

        amount: value,

        payout: {
          method,
          accountName: accountName.trim(),
          walletNumber: walletNumber?.trim() || "",
          bankName: bankName?.trim() || "",
          accountNumber: accountNumber?.trim() || "",
          branchName: branchName?.trim() || "",
        },

        note: String(note || "").slice(0, 500),
        status: "Pending",
      });

      await withdrawal.save({ session });

      created = withdrawal;
    });

    return res.status(201).json({
      success: true,
      message: "Withdrawal request submitted successfully.",
      data: { withdrawal: created },
    });
  } catch (error) {
    const knownError = createWithdrawalErrors[error.message];

    if (knownError) {
      return fail(res, knownError.status, knownError.message);
    }

    console.error("Create withdrawal:", error);

    return fail(res, 500, "Unable to submit withdrawal request.");
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const getMyWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({
      "requester.userId": req.user.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      message: "Withdrawal history fetched successfully.",
      data: { withdrawals },
    });
  } catch (error) {
    console.error("My withdrawals:", error);

    return fail(res, 500, "Unable to fetch withdrawal history.");
  }
};

export const getAdminWithdrawals = async (req, res) => {
  try {
    const { status, method, search } = req.query;
    const filter = {};

    if (["Pending", "Approved", "Rejected"].includes(status)) {
      filter.status = status;
    }

    if (["bkash", "nagad", "bank_transfer"].includes(method)) {
      filter["payout.method"] = method;
    }

    if (search?.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { withdrawalId: regex },
        { "requester.name": regex },
        { "requester.email": regex },
        { "donationRequest.title": regex },
      ];
    }

    const withdrawals = await Withdrawal.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.json({
      success: true,
      message: "Withdrawal requests fetched successfully.",
      data: { withdrawals },
    });
  } catch (error) {
    console.error("Admin withdrawals:", error);

    return fail(res, 500, "Unable to fetch withdrawal requests.");
  }
};

export const updateWithdrawalStatus = async (req, res) => {
  try {
    const { status, payoutReference, adminNote } = req.body || {};

    if (!["Approved", "Rejected"].includes(status)) {
      return fail(res, 400, "Invalid withdrawal status.");
    }

    if (
      status === "Approved" &&
      !payoutReference?.trim()
    ) {
      return fail(
        res,
        400,
        "Enter the payout transaction/reference ID after sending money."
      );
    }

    const admin = await User.findById(req.user.id)
      .select("fullName")
      .lean();

    if (!admin) {
      return fail(res, 404, "Admin user not found.");
    }

    const update = {
      $set: {
        status,
        admin: {
          userId: req.user.id,
          name: admin.fullName || "Admin",
        },
        adminNote: String(adminNote || "").slice(0, 500),
        processedAt: new Date(),

        ...(status === "Approved"
          ? { payoutReference: payoutReference.trim() }
          : {}),
      },
    };

    // Only pending requests can be processed.
    const withdrawal = await Withdrawal.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "Pending",
      },
      update,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!withdrawal) {
      return fail(res, 404, "Pending withdrawal request not found.");
    }

    return res.json({
      success: true,
      message:
        status === "Approved"
          ? "Payout recorded. Withdrawal marked as approved."
          : "Withdrawal request rejected.",
      data: { withdrawal },
    });
  } catch (error) {
    console.error("Update withdrawal:", error);

    return fail(res, 500, "Unable to update withdrawal request.");
  }
};
