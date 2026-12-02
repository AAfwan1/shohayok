
import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Interest from "../models/Interest.js";
import Donation from "../models/Donation.js";

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

/**
 * Checks whether a supplied value is a valid MongoDB ObjectId.
 * Used to validate post IDs and user IDs before database queries.
 */
const isValidId = (id) => mongoose.isValidObjectId(id);

/**
 * Retrieves the authenticated user's basic account information.
 * Only selects fields required for authorization and account checks.
 */
const getActor = (req) =>
  User.findById(req.user.id).select("_id role emailVerified");

/**
 * Validates an image URL.
 * Allows HTTP/HTTPS URLs and rejects URLs containing credentials.
 */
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

/**
 * Validates an optional date value.
 * Accepts undefined, null, or a valid date.
 */
const validDate = (value) =>
  value === undefined ||
  value === null ||
  (!Number.isNaN(new Date(value).getTime()));

/**
 * Validates and sanitizes post creation/update data.
 *
 * Supported types:
 * - event
 * - donation_request
 *
 * partial = false: validates required fields for creation.
 * partial = true: validates only fields supplied for updates.
 *
 * Returns validated update data or null when invalid.
 */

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

  // Event details
  if (type === "event") {
    if (!partial || Object.hasOwn(body, "eventDetails")) {
      const details = body.eventDetails;

      if (!details || typeof details !== "object" || Array.isArray(details)) {
        return null;
      }

      const { startAt, endAt, location, address, category } = details;

      if (
        !validDate(startAt) ||
        !validDate(endAt) ||
        !startAt ||
        !endAt ||
        new Date(endAt) <= new Date(startAt) ||
        typeof location !== "string" ||
        !location.trim() ||
        location.trim().length > 200 ||
        (category !== undefined &&
          (typeof category !== "string" || category.trim().length > 100)) ||
        (address !== undefined &&
          (typeof address !== "string" || address.trim().length > 300))
      ) return null;

      updates.eventDetails = {
        startAt: new Date(startAt),
        endAt: new Date(endAt),
        location: location.trim(),
        address: address?.trim() || "",
        category: category?.trim() || "",
      };
    }
  }

  // Donation request details
  if (type === "donation_request") {
    if (!partial || Object.hasOwn(body, "donationDetails")) {
      const details = body.donationDetails;

      if (
        !details ||
        typeof details !== "object" ||
        Array.isArray(details) ||
        !Number.isFinite(details.goalAmount) ||
        details.goalAmount < 1 ||
        details.goalAmount > 1000000000 ||
        typeof details.location !== "string" ||
        !details.location.trim() ||
        details.location.trim().length > 200 ||
        (details.category !== undefined &&
          (typeof details.category !== "string" ||
            details.category.trim().length > 100)) ||
        !validDate(details.neededBy)
      ) return null;

      updates.donationDetails = {
        goalAmount: details.goalAmount,
        currency: "BDT",
        category: details.category?.trim() || "",
        location: details.location.trim(),
        neededBy: details.neededBy ? new Date(details.neededBy) : null,
      };
    }
  }

  return Object.keys(updates).length ? updates : null;
}


/**
 * Parses and limits pagination query parameters.
 * Maximum page size is 30 records.
 */
function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    30,
    Math.max(1, Number.parseInt(query.limit, 10) || 10)
  );

  return { page, limit, skip: (page - 1) * limit };
}

/* =========================================================
   POST CREATION
========================================================= */

/**
 * CREATE POST
 *
 * Route: POST /api/posts
 * Access: Authenticated, email-verified users.
 *
 * Creates an event or donation request.
 * Every new post starts with pending status.
 * Admin/moderator approval is required before public visibility.
 */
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

/* =========================================================
   PUBLIC POST FEED
========================================================= */

/**
 * GET ALL APPROVED POSTS
 *
 * Route: GET /api/posts
 * Access: Public.
 *
 * Returns approved events and donation requests.
 * Optional type filter:
 * - ?type=event
 * - ?type=donation_request
 *
 * Results are sorted newest to oldest.
 * Supports pagination and safe author population.
 * Pending and rejected posts are never returned.
 */

export async function getPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const { type } = req.query;

    if (type && !["event", "donation_request"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post type.",
      });
    }

    const filter = {
      status: "approved",
      ...(type ? { type } : {}),
    };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .select(
          "author type title description coverImage images eventDetails donationDetails interestCount shareCount createdAt updatedAt"
        )
        .populate("author", "fullName username profileImage")
        .sort({ createdAt: -1, _id: -1 })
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


/* =========================================================
   AUTHENTICATED USER POSTS
========================================================= */

/**
 * GET CURRENT USER'S POSTS
 *
 * Route: GET /api/posts/mine
 * Access: Authenticated users.
 *
 * Returns all posts belonging to the logged-in user,
 * including pending, approved and rejected posts.
 * Sorted newest to oldest with pagination.
 */
export async function getMyPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { author: req.user.id };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .select(
          "author type title description coverImage images eventDetails donationDetails status rejectionReason interestCount shareCount createdAt updatedAt"
        )
        .populate("author", "fullName username profileImage")
        .sort({ createdAt: -1, _id: -1 })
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
    console.error("Get own posts error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your posts.",
    });
  }
}

/**
 * GET A USER'S PUBLIC POSTS
 *
 * Route: GET /api/posts/user/:userId
 * Access: Public.
 *
 * Returns only approved posts created by the specified user.
 * Never exposes pending or rejected posts.
 * Supports pagination and newest-first sorting.
 */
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

/* =========================================================
   SINGLE POST
========================================================= */

/**
 * GET SINGLE APPROVED POST
 *
 * Route: GET /api/posts/:id
 * Access: Public.
 *
 * Retrieves one approved event or donation request.
 * Returns 404 for invalid IDs, missing posts,
 * pending posts and rejected posts.
 */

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

    let raisedAmount = 0;
    let donorCount = 0;

    if (post.type === "donation_request") {
      const [summary] = await Donation.aggregate([
        {
          $match: {
            "donationRequest.postId": post._id,
            paymentStatus: "Completed",
          },
        },
        {
          $group: {
            _id: null,
            raisedAmount: { $sum: "$amount" },
            donorCount: { $sum: 1 },
          },
        },
      ]);

      raisedAmount = summary?.raisedAmount || 0;
      donorCount = summary?.donorCount || 0;
    }

    const goalAmount =
      Number(post.donationDetails?.goalAmount) || 0;

    const remainingAmount = Math.max(
      0,
      goalAmount - raisedAmount
    );

    const progressPercent =
      goalAmount > 0
        ? Math.min(
            100,
            Math.round((raisedAmount / goalAmount) * 100)
          )
        : 0;

    return res.json({
      success: true,
      data: {
        post: {
          ...post,
          raisedAmount,
          donorCount,
          remainingAmount,
          progressPercent,
        },
      },
    });
  } catch (error) {
    console.error("Get post error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve post.",
    });
  }
}

/* =========================================================
   POST UPDATES
========================================================= */


/* UPDATE POST
   Access: Owner, admin, or moderator.
*/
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

    const isOwner =
      post.author.toString() === actor._id.toString();

    const isAdminOrModerator =
      ["admin", "modaretor"].includes(actor.role);

    if (!isOwner && !isAdminOrModerator) {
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

    // Only ordinary owner edits require fresh moderation.
    if (!isAdminOrModerator) {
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

/* DELETE POST
   Access: Owner, admin, or moderator.
*/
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

    const isOwner =
      post.author.toString() === actor._id.toString();

    const isAdminOrModerator =
      ["admin", "modaretor"].includes(actor.role);

    if (!isOwner && !isAdminOrModerator) {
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
      message: "Unable to delete this post.",
    });
  }
}

/* =========================================================
   POST MODERATION
========================================================= */

/**
 * GET MODERATION QUEUE
 *
 * Route: GET /api/posts/moderation
 * Access: Admin and moderator.
 *
 * Returns posts filtered by moderation status.
 * Defaults to pending posts.
 * Supports pagination.
 * Oldest pending posts appear first for review.
 */
export async function getModerationPosts(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);

    const { status = "all", type, search, fromDate, toDate } = req.query;

    const validStatuses = ["all", "pending", "approved", "rejected"];
    const validTypes = ["event", "donation_request"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post status.",
      });
    }

    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post type.",
      });
    }

    const filter = {};

    if (status !== "all") {
      filter.status = status;
    }

    if (type) {
      filter.type = type;
    }

    // Escape regex characters to prevent user input
    // from becoming an unintended regular expression.
    if (typeof search === "string" && search.trim()) {
      const safeSearch = search.trim().slice(0, 100).replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { "author.fullName": { $regex: safeSearch, $options: "i" } },
        { "author.username": { $regex: safeSearch, $options: "i" } },
      ];
    }

    const parseDate = (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

      const date = new Date(`${value}T00:00:00.000Z`);

      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      ) {
        return null;
      }

      return date;
    };

    let startDate;
    let endDate;

    if (fromDate) {
      startDate = parseDate(fromDate);

      if (!startDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid start date.",
        });
      }
    }

    if (toDate) {
      endDate = parseDate(toDate);

      if (!endDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid end date.",
        });
      }

      // Include the entire selected end date.
      endDate.setUTCDate(endDate.getUTCDate() + 1);
    }

    if (startDate && endDate && startDate >= endDate) {
      return res.status(400).json({
        success: false,
        message: "End date must be on or after start date.",
      });
    }

    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) filter.createdAt.$gte = startDate;
      if (endDate) filter.createdAt.$lt = endDate;
    }

    // Search populated author fields using an aggregation lookup.
    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "author",
          foreignField: "_id",
          as: "author",
        },
      },
      {
        $unwind: {
          path: "$author",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $match: filter },
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $facet: {
          posts: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                title: 1,
                description: 1,
                type: 1,
                status: 1,
                coverImage: 1,
                images: 1,
                eventDetails: 1,
                donationDetails: 1,
                rejectionReason: 1,
                interestCount: 1,
                shareCount: 1,
                createdAt: 1,
                updatedAt: 1,
                author: {
                  _id: "$author._id",
                  fullName: "$author.fullName",
                  username: "$author.username",
                  profileImage: "$author.profileImage",
                },
              },
            },
          ],
          count: [{ $count: "total" }],
        },
      },
    ];

    const [result] = await Post.aggregate(pipeline);

    const posts = result?.posts || [];
    const total = result?.count?.[0]?.total || 0;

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
      message: "Unable to retrieve posts.",
    });
  }
}
/**
 * APPROVE OR REJECT POST
 *
 * Route: PATCH /api/posts/:id/moderation
 * Access: Admin and moderator.
 *
 * Approves or rejects a post.
 * Records the reviewer and review date.
 * Rejection requires a reason.
 */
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

/* =========================================================
   EVENT INTEREST
========================================================= */

/**
 * ADD INTEREST TO EVENT
 *
 * Route: PUT /api/posts/:id/interest
 * Access: Authenticated users.
 *
 * Only approved events accept interest.
 * Users cannot register interest in their own events.
 * Duplicate interest records are prevented by the
 * unique compound index in the Interest model.
 */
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

/**
 * REMOVE INTEREST FROM EVENT
 *
 * Route: DELETE /api/posts/:id/interest
 * Access: Authenticated users.
 *
 * Removes the current user's interest record.
 * Decreases the event's interest count when a record exists.
 */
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

/**
 * CHECK CURRENT USER'S EVENT INTEREST
 *
 * Route: GET /api/posts/:id/interest
 * Access: Authenticated users.
 *
 * Checks whether the logged-in user has registered
 * interest in the specified post.
 */

export async function getMyInterest(req, res) {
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
    }).select("_id");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const interested = await Interest.exists({
      post: post._id,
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


/**
 * GET INTERESTED USERS
 *
 * Route: GET /api/posts/:id/interests
 * Access: Event owner or admin.
 *
 * Returns paginated user information for people
 * interested in the specified event.
 * Does not expose attendee information to unauthorized users.
 */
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

/* =========================================================
   POST SHARING
========================================================= */

/**
 * TRACK POST SHARE
 *
 * Route: POST /api/posts/:id/share
 * Access: Public.
 *
 * Increments the share count of an approved post.
 * Does not expose pending or rejected posts.
 */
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
