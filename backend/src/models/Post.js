import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["event", "donation_request"],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },

    coverImage: {
      type: String,
      default: "",
      maxlength: 2048,
    },

    images: [
      {
        type: String,
        maxlength: 2048,
      },
    ],

    eventDetails: {
      startAt: Date,
      endAt: Date,

      category: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      location: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      address: {
        type: String,
        trim: true,
        maxlength: 300,
      },
    },

    donationDetails: {
      goalAmount: {
        type: Number,
        min: 1,
      },

      currency: {
        type: String,
        default: "BDT",
        enum: ["BDT"],
      },

      category: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      location: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      neededBy: Date,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },

    rejectionReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    interestCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    shareCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

const Post =
  mongoose.models.Post || mongoose.model("Post", postSchema);

export default Post;