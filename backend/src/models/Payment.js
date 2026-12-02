
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    tranId: { type: String, required: true, unique: true, index: true },
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: "BDT" },
    status: {
      type: String,
      enum: ["Initiated", "Completed", "Failed", "Cancelled"],
      default: "Initiated",
    },
    validationId: String,
    bankTransactionId: String,
    gatewayResponse: mongoose.Schema.Types.Mixed,
    validatedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.models.Payment ||
  mongoose.model("Payment", paymentSchema);
