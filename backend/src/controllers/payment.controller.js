
import crypto from "node:crypto";
import Post from "../models/Post.js";
import User from "../models/User.js";
import Donation from "../models/Donation.js";
import Payment from "../models/Payment.js";
import {
  createPaymentSession,
  validatePayment,
} from "../services/sslcommerz.service.js";

const frontend = () => process.env.FRONTEND_URL;
export const verifyDonationPayment = async (req, res) => {
  try {
    const { tranId } = req.params;

    if (!/^SH-\d{13}-[a-f0-9]{8}$/i.test(tranId || "")) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction ID.",
      });
    }

    const payment = await Payment.findOne({ tranId })
      .select("tranId amount currency status")
      .lean();

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found.",
      });
    }

    const donation = await Donation.findOne({
      transactionId: tranId,
    })
      .select("paymentStatus donationRequest.title")
      .lean();

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: "Donation record not found.",
      });
    }

    return res.json({
      success: true,
      data: {
        transactionId: payment.tranId,
        status:
          payment.status === "Completed" &&
          donation.paymentStatus === "Completed"
            ? "Completed"
            : donation.paymentStatus,
        amount: payment.amount,
        currency: payment.currency,
        title: donation.donationRequest?.title || "Donation",
      },
    });
  } catch (error) {
    console.error("Verify donation payment:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
};

const redirectResult = (res, status, tranId) =>
  res.redirect(
    `${frontend()}/donation/${status}?transaction=${encodeURIComponent(tranId || "")}`
  );

export const initiateDonation = async (req, res) => {
  try {
    const { postId, amount, name, email, phone, note = "" } = req.body;

    const numericAmount = Number(amount);

    if (
      !postId ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 10 ||
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid donation details. Minimum donation is ৳10.",
      });
    }

    const post = await Post.findOne({
      _id: postId,
      type: "donation_request",
      status: "approved",
    }).lean();

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Approved donation request not found.",
      });
    }

    const owner = await User.findById(post.author).select("fullName").lean();

    const tranId = `SH-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    const donation = await Donation.create({
      transactionId: tranId,
      donor: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
      donationRequest: {
        postId: post._id,
        title: post.title,
        ownerId: post.author,
        ownerName: owner?.fullName || "Deleted user",
      },
      amount: numericAmount,
      currency: "BDT",
      note: String(note).slice(0, 500),
      paymentStatus: "Pending",
    });

    const payment = await Payment.create({
      tranId,
      donation: donation._id,
      amount: numericAmount,
      currency: "BDT",
    });

    try {
      const apiResponse = await createPaymentSession({
        total_amount: numericAmount,
        currency: "BDT",
        tran_id: tranId,
        success_url: `${process.env.API_URL}/api/payments/success`,
        fail_url: `${process.env.API_URL}/api/payments/fail`,
        cancel_url: `${process.env.API_URL}/api/payments/cancel`,
        ipn_url: `${process.env.API_URL}/api/payments/ipn`,
        shipping_method: "NO",
        product_name: post.title.slice(0, 200),
        product_category: "Donation",
        product_profile: "general",
        cus_name: name.trim(),
        cus_email: email.trim(),
        cus_add1: "Bangladesh",
        cus_city: "Dhaka",
        cus_country: "Bangladesh",
        cus_phone: phone.trim(),
      });

      if (!apiResponse?.GatewayPageURL) {
        throw new Error("SSLCommerz did not return a checkout URL.");
      }

      payment.gatewayResponse = {
        sessionkey: apiResponse.sessionkey,
        status: apiResponse.status,
      };
      await payment.save();

      return res.json({
        success: true,
        message: "Payment session created.",
        data: {
          transactionId: tranId,
          checkoutUrl: apiResponse.GatewayPageURL,
        },
      });
    } catch (gatewayError) {
      donation.paymentStatus = "Failed";
      payment.status = "Failed";
      await Promise.all([donation.save(), payment.save()]);
      throw gatewayError;
    }
  } catch (error) {
    console.error("Initiate donation:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to start donation payment.",
    });
  }
};

const processSuccessfulPayment = async (req, res, isIpn = false) => {
  const tranId = req.body?.tran_id || req.query?.tran_id;
  const valId = req.body?.val_id || req.query?.val_id;

  try {
    if (!tranId || !valId) {
      return isIpn
        ? res.status(400).send("Invalid notification")
        : redirectResult(res, "failed", tranId);
    }

    const payment = await Payment.findOne({ tranId });

    if (!payment) {
      return isIpn
        ? res.status(404).send("Transaction not found")
        : redirectResult(res, "failed", tranId);
    }

    if (payment.status === "Completed") {
      return isIpn
        ? res.status(200).send("Already validated")
        : redirectResult(res, "success", tranId);
    }

    const validation = await validatePayment(valId);

    const valid =
      ["VALID", "VALIDATED"].includes(validation?.status) &&
      Number(validation?.amount) === payment.amount &&
      validation?.currency === payment.currency &&
      validation?.tran_id === payment.tranId;

    if (!valid) {
      return isIpn
        ? res.status(400).send("Payment validation failed")
        : redirectResult(res, "failed", tranId);
    }

    const donation = await Donation.findById(payment.donation);

    if (!donation) {
      return isIpn
        ? res.status(404).send("Donation not found")
        : redirectResult(res, "failed", tranId);
    }

    if (donation.paymentStatus !== "Completed") {
      donation.paymentStatus = "Completed";
      donation.paidAt = new Date();

      payment.status = "Completed";
      payment.validationId = valId;
      payment.bankTransactionId = validation?.bank_tran_id || "";
      payment.gatewayResponse = validation;
      payment.validatedAt = new Date();

      await Promise.all([donation.save(), payment.save()]);
    }

    return isIpn
      ? res.status(200).send("Payment validated")
      : redirectResult(res, "success", tranId);
  } catch (error) {
    console.error("Payment validation:", error);
    return isIpn
      ? res.status(500).send("Validation error")
      : redirectResult(res, "failed", tranId);
  }
};

export const paymentSuccess = (req, res) =>
  processSuccessfulPayment(req, res);

export const paymentIpn = (req, res) =>
  processSuccessfulPayment(req, res, true);

export const paymentFailed = async (req, res) => {
  const tranId = req.body?.tran_id;

  if (tranId) {
    await Promise.all([
      Donation.updateOne(
        { transactionId: tranId, paymentStatus: "Pending" },
        { $set: { paymentStatus: "Failed" } }
      ),
      Payment.updateOne(
        { tranId, status: "Initiated" },
        { $set: { status: "Failed" } }
      ),
    ]);
  }

  return redirectResult(res, "failed", tranId);
};

export const paymentCancelled = async (req, res) => {
  const tranId = req.body?.tran_id;

  if (tranId) {
    await Promise.all([
      Donation.updateOne(
        { transactionId: tranId, paymentStatus: "Pending" },
        { $set: { paymentStatus: "Cancelled" } }
      ),
      Payment.updateOne(
        { tranId, status: "Initiated" },
        { $set: { status: "Cancelled" } }
      ),
    ]);
  }

  return redirectResult(res, "cancelled", tranId);
};
