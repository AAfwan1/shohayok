
import mongoose from "mongoose";

const withdrawalSchema = new mongoose.Schema(
  {
    withdrawalId: { type: String, required: true, unique: true, index: true },

    requester: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      name: { type: String, required: true },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },

    donationRequest: {
      postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post", default: null },
      title: { type: String, required: true },
      goalAmount: { type: Number, default: 0 },
    },

    amount: { type: Number, required: true, min: 1 },

    payout: {
      method: {
        type: String,
        enum: ["bkash", "nagad", "bank_transfer"],
        required: true,
      },
      accountName: { type: String, required: true },
      walletNumber: String,
      bankName: String,
      accountNumber: String,
      branchName: String,
    },

    note: { type: String, maxlength: 500, default: "" },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
      index: true,
    },

    admin: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      name: String,
    },

    payoutReference: String,
    adminNote: String,
    processedAt: Date,
  },
  { timestamps: true }
);

withdrawalSchema.index({ "requester.userId": 1, createdAt: -1 });
withdrawalSchema.index({ "donationRequest.postId": 1, status: 1 });

export default mongoose.models.Withdrawal ||
  mongoose.model("Withdrawal", withdrawalSchema);
