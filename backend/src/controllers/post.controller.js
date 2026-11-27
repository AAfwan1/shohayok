
import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Interest from "../models/Interest.js";

const isValidId = (id) => mongoose.isValidObjectId(id);

const getActor = (req) =>
  User.findById(req.user.id).select("_id role emailVerified");

const validImage = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

const validDate = (value) =>
  value === undefined ||
  value === null ||
  (!Number.isNaN(new Date(value).getTime()));

function validatePost(body, type, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const updates = {};

  if (!partial || Object.hasOwn(body, "title")) {
    if (
      typeof body.title !== "string" ||
      !body.title.trim() ||
      body.title.trim().length > 150
    ) return null;

    updates.title = body.title.trim();
  }

  if (!partial || Object.hasOwn(body, "description")) {
    if (
      typeof body.description !== "string" ||
      !body.description.trim() ||
      body.description.trim().length > 10000
    ) return null;

    updates.description = body.description.trim();
  }

  if (Object.hasOwn(body, "coverImage")) {
    if (
      typeof body.coverImage !== "string" ||
      body.coverImage.length > 2048 ||
      !validImage(body.coverImage)
    ) return null;

    updates.coverImage = body.coverImage.trim();
  }

  if (Object.hasOwn(body, "images")) {
    if (
      !Array.isArray(body.images) ||
      body.images.length > 10 ||
      !body.images.every(
        (image) =>
          typeof image === "string" &&
          image.length <= 2048 &&
          validImage(image)
      )
    ) return null;

    updates.images = body.images.map((image) => image.trim());
  }

  if (type === "event") {
    const details = body.eventDetails;

    if (!partial || Object.hasOwn(body, "eventDetails")) {
      if (!details || typeof details !== "object" || Array.isArray(details)) {
        return null;
      }

      const startAt = details.startAt;
      const endAt = details.endAt;

      if (
        !validDate(startAt) ||
        !validDate(endAt) ||
        !startAt ||
        !endAt ||
        new Date(endAt) <= new Date(startAt) ||
        typeof details.location !== "string" ||
        !details.location.trim() ||
        details.location.length > 200 ||
        (details.address !== undefined &&
          (typeof details.address !== "string" ||
            details.address.length > 300))
      ) return null;

      updates.eventDetails = {
        startAt: new Date(startAt),
        endAt: new Date(endAt),
        location: details.location.trim(),
        address: details.address?.trim() || "",
      };
    }
  }

  if (type === "donation_request") {
    const details = body.donationDetails;

    if (!partial || Object.hasOwn(body, "donationDetails")) {
      if (
        !details ||
        typeof details !== "object" ||
        Array.isArray(details) ||
        !Number.isFinite(details.goalAmount) ||
        details.goalAmount < 1 ||
        details.goalAmount > 1000000000 ||
        (details.category !== undefined &&
          (typeof details.category !== "string" ||
            details.category.length > 100)) ||
        !validDate(details.neededBy)
      ) return null;

      updates.donationDetails = {
        goalAmount: details.goalAmount,
        currency: "BDT",
        category: details.category?.trim() || "",
        neededBy: details.neededBy ? new Date(details.neededBy) : null,
      };
    }
  }

  return Object.keys(updates).length ? updates : null;
}

function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    30,
    Math.max(1, Number.parseInt(query.limit, 10) || 10)
  );

  return { page, limit, skip: (page - 1) * limit };
}

// CREATE POST
export async function createPost(req, res) {
  let createdPost;

  try {
    const actor = await getActor(req);

    if (!actor || !actor.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Unable to create this post.",
      });
    }

    const { type } = req.body || {};

    if (!["event", "donation_request"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post type.",
      });
    }

    const data = validatePost(req.body, type);

    if (!data) {
      return res.status(400).json({
        success: false,
        message: "Please check your post information.",
      });
    }

    createdPost = await Post.create({
      ...data,
      type,
      author: actor._id,
      status: "pending",
    });

    const userUpdate = await User.updateOne(
      { _id: actor._id },
      { $addToSet: { posts: createdPost._id } }
    );

    if (!userUpdate.matchedCount) {
      await Post.deleteOne({ _id: createdPost._id });
      return res.status(404).json({
        success: false,
        message: "Unable to create this post.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Post submitted for review.",
      data: { post: createdPost },
    });
  } catch (error) {
    if (createdPost) {
      await Post.deleteOne({ _id: createdPost._id }).catch(() => {});
    }

    console.error("Create post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create this post.",
    });
  }
}

// PUBLIC APPROVED FEED
export async function getPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { status: "approved" };

    if (["event", "donation_request"].includes(req.query.type)) {
      filter.type = req.query.type;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "fullName username profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve posts.",
    });
  }
}

// CURRENT USER'S POSTS, INCLUDING PENDING/REJECTED
export async function getMyPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { author: req.user.id };

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get own posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your posts.",
    });
  }
}

// PUBLIC POSTS FOR A USER PROFILE
export async function getUserPosts(req, res) {
  try {
    const { userId } = req.params;

    if (!isValidId(userId)) {
      return res.status(404).json({
        success: false,
        message: "Posts not found.",
      });
    }

    const { page, limit, skip } = pagination(req.query);
    const filter = { author: userId, status: "approved" };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "fullName username profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get user posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve posts.",
    });
  }
}

// SINGLE PUBLIC POST
export async function getPost(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const post = await Post.findOne({
      _id: req.params.id,
      status: "approved",
    })
      .populate("author", "fullName username profileImage")
      .lean();

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    return res.json({ success: true, data: { post } });
  } catch (error) {
    console.error("Get post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve post.",
    });
  }
}

// EDIT OWN POST; ADMIN CAN EDIT ANY POST
export async function updatePost(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const actor = await getActor(req);
    const post = await Post.findById(req.params.id);

    if (!actor || !post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const isOwner = post.author.toString() === actor._id.toString();
    const isAdmin = actor.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this post.",
      });
    }

    const updates = validatePost(req.body, post.type, true);

    if (!updates) {
      return res.status(400).json({
        success: false,
        message: "Please check your post information.",
      });
    }

    Object.assign(post, updates);

    // User edits require a fresh review.
    if (!isAdmin) {
      post.status = "pending";
      post.reviewedBy = null;
      post.reviewedAt = null;
      post.rejectionReason = "";
    }

    await post.save();

    return res.json({
      success: true,
      message: "Post updated successfully.",
      data: { post },
    });
  } catch (error) {
    console.error("Update post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update post.",
    });
  }
}

// DELETE OWN POST; ADMIN CAN DELETE ANY POST
export async function deletePost(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const actor = await getActor(req);
    const post = await Post.findById(req.params.id);

    if (!actor || !post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const isOwner = post.author.toString() === actor._id.toString();

    if (!isOwner && actor.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this post.",
      });
    }

    await Promise.all([
      Post.deleteOne({ _id: post._id }),
      Interest.deleteMany({ post: post._id }),
      User.updateOne(
        { _id: post.author },
        { $pull: { posts: post._id } }
      ),
    ]);

    return res.json({
      success: true,
      message: "Post deleted successfully.",
    });
  } catch (error) {
    console.error("Delete post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete post.",
    });
  }
}

// ADMIN/MODERATOR REVIEW QUEUE
export async function getModerationPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const status = ["pending", "approved", "rejected"].includes(req.query.status)
      ? req.query.status
      : "pending";

    const filter = { status };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "fullName username profileImage")
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get moderation posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve moderation posts.",
    });
  }
}

// ADMIN/MODERATOR APPROVAL OR REJECTION
export async function moderatePost(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const { status, rejectionReason = "" } = req.body || {};

    if (
      !["approved", "rejected"].includes(status) ||
      typeof rejectionReason !== "string" ||
      rejectionReason.length > 500 ||
      (status === "rejected" && !rejectionReason.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid moderation decision.",
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    post.status = status;
    post.rejectionReason =
      status === "rejected" ? rejectionReason.trim() : "";
    post.reviewedBy = req.user.id;
    post.reviewedAt = new Date();

    await post.save();

    return res.json({
      success: true,
      message: `Post ${status}.`,
      data: { post },
    });
  } catch (error) {
    console.error("Moderate post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to review this post.",
    });
  }
}

// REGISTER INTEREST IN AN APPROVED EVENT
export async function addInterest(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const post = await Post.findOne({
      _id: req.params.id,
      type: "event",
      status: "approved",
    }).select("_id author");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (post.author.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot register interest in your own event.",
      });
    }

    try {
      await Interest.create({
        post: post._id,
        user: req.user.id,
      });

      await Post.updateOne(
        { _id: post._id },
        { $inc: { interestCount: 1 } }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
    }

    return res.json({
      success: true,
      message: "Interest recorded.",
      data: { interested: true },
    });
  } catch (error) {
    console.error("Add interest error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to record your interest.",
    });
  }
}

// REMOVE INTEREST
export async function removeInterest(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const interest = await Interest.findOneAndDelete({
      post: req.params.id,
      user: req.user.id,
    });

    if (interest) {
      await Post.updateOne(
        { _id: req.params.id, interestCount: { $gt: 0 } },
        { $inc: { interestCount: -1 } }
      );
    }

    return res.json({
      success: true,
      message: "Interest removed.",
      data: { interested: false },
    });
  } catch (error) {
    console.error("Remove interest error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove your interest.",
    });
  }
}

// CHECK WHETHER CURRENT USER IS INTERESTED
export async function getMyInterest(req, res) {
  try {
    const interested = await Interest.exists({
      post: req.params.id,
      user: req.user.id,
    });

    return res.json({
      success: true,
      data: { interested: Boolean(interested) },
    });
  } catch (error) {
    console.error("Get interest error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interest.",
    });
  }
}

// EVENT OWNER OR ADMIN CAN SEE INTERESTED USERS
export async function getInterestedUsers(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const actor = await getActor(req);
    const post = await Post.findById(req.params.id).select("author type");

    if (!actor || !post || post.type !== "event") {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const isOwner = post.author.toString() === actor._id.toString();

    if (!isOwner && actor.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot view this event's interested users.",
      });
    }

    const { page, limit, skip } = pagination(req.query);

    const [interests, total] = await Promise.all([
      Interest.find({ post: post._id })
        .populate("user", "fullName username profileImage")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Interest.countDocuments({ post: post._id }),
    ]);

    return res.json({
      success: true,
      data: {
        users: interests
          .filter((item) => item.user)
          .map((item) => ({
            ...item.user,
            interestedAt: item.createdAt,
          })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get interested users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve interested users.",
    });
  }
}

// TRACK A SHARE ACTION
export async function sharePost(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, status: "approved" },
      { $inc: { shareCount: 1 } },
      { new: true }
    ).select("_id shareCount");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    return res.json({
      success: true,
      data: { shareCount: post.shareCount },
    });
  } catch (error) {
    console.error("Share post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to share this post.",
    });
  }
}
