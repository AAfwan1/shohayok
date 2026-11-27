

import mongoose from "mongoose";

const interestSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

interestSchema.index({ post: 1, user: 1 }, { unique: true });
interestSchema.index({ user: 1, createdAt: -1 });

const Interest =
  mongoose.models.Interest ||
  mongoose.model("Interest", interestSchema);

export default Interest;
