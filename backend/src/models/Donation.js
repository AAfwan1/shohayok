
import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    donor: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },

    donationRequest: {
      postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: null,
      },
      title: { type: String, required: true },
      ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      ownerName: { type: String, default: "Deleted user" },
    },

    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "BDT" },
    note: { type: String, maxlength: 500, default: "" },
    paymentMethod: { type: String, default: "SSLCommerz" },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Completed", "Failed", "Cancelled", "Refunded"],
      default: "Pending",
      index: true,
    },

    paidAt: Date,

    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 10 * 60 * 1000),
    },
  },
  { timestamps: true }
);

donationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

donationSchema.index({ "donationRequest.ownerId": 1, paymentStatus: 1 });
donationSchema.index({ "donationRequest.postId": 1, paymentStatus: 1 });

export default mongoose.models.Donation ||
  mongoose.model("Donation", donationSchema);
