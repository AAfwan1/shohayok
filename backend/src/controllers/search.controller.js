
import Post from "../models/Post.js";
import User from "../models/User.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPostType = (search) => {
  const normalized = search.toLowerCase().replace(/[_-]/g, " ").trim();

  if (["event", "events"].includes(normalized)) {
    return "event";
  }

  if (
    ["donation", "donations", "donation request", "donation requests"].includes(
      normalized
    )
  ) {
    return "donation_request";
  }

  return null;
};

export async function searchPosts(req, res) {
  try {
    const rawSearch = req.query.q ?? req.query.search ?? "";

    if (typeof rawSearch !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid search query.",
      });
    }

    const search = rawSearch.trim().slice(0, 100);

    if (!search) {
      return res.status(400).json({
        success: false,
        message: "Please enter something to search.",
      });
    }

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      30,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const type =
      typeof req.query.type === "string"
        ? req.query.type.trim()
        : "";

    if (type && !["event", "donation_request"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid search type.",
      });
    }

    const regex = escapeRegex(search);
    const searchRegex = new RegExp(regex, "i");
    const normalizedSearch = search.toLowerCase();
    const detectedType = getPostType(search);

    // Find matching authors.
    const matchingUsers = await User.find({
      $or: [
        { fullName: searchRegex },
        { username: searchRegex },
      ],
    })
      .select("_id")
      .limit(100)
      .lean();

    const authorIds = matchingUsers.map((user) => user._id);

    // Match approved posts across all searchable fields.
    const filter = {
      status: "approved",
      ...(type ? { type } : {}),

      $or: [
        { title: searchRegex },
        { description: searchRegex },

        { "eventDetails.category": searchRegex },
        { "eventDetails.location": searchRegex },
        { "eventDetails.address": searchRegex },

        { "donationDetails.category": searchRegex },
        { "donationDetails.location": searchRegex },

        ...(detectedType ? [{ type: detectedType }] : []),

        ...(authorIds.length
          ? [{ author: { $in: authorIds } }]
          : []),
      ],
    };

    const regexMatch = (field) => ({
      $regexMatch: {
        input: { $ifNull: [field, ""] },
        regex,
        options: "i",
      },
    });

    const exactMatch = (field) => ({
      $eq: [
        { $toLower: { $ifNull: [field, ""] } },
        normalizedSearch,
      ],
    });

    // Calculate relevance score.
    const relevanceScore = {
      $add: [
        // Exact title
        {
          $cond: [exactMatch("$title"), 1200, 0],
        },

        // Partial title match
        {
          $cond: [regexMatch("$title"), 1000, 0],
        },

        // Exact post type
        {
          $cond: [
            detectedType
              ? { $eq: ["$type", detectedType] }
              : false,
            900,
            0,
          ],
        },

        // Exact category
        {
          $cond: [
            {
              $or: [
                exactMatch("$eventDetails.category"),
                exactMatch("$donationDetails.category"),
              ],
            },
            800,
            0,
          ],
        },

        // Partial category
        {
          $cond: [
            {
              $or: [
                regexMatch("$eventDetails.category"),
                regexMatch("$donationDetails.category"),
              ],
            },
            700,
            0,
          ],
        },

        // Location and address
        {
          $cond: [
            {
              $or: [
                regexMatch("$eventDetails.location"),
                regexMatch("$eventDetails.address"),
                regexMatch("$donationDetails.location"),
              ],
            },
            500,
            0,
          ],
        },

        // Description
        {
          $cond: [regexMatch("$description"), 300, 0],
        },

        // Author name or username
        {
          $cond: [
            { $in: ["$author", authorIds] },
            200,
            0,
          ],
        },
      ],
    };

    const [posts, total] = await Promise.all([
      Post.aggregate([
        { $match: filter },

        {
          $addFields: {
            _searchScore: relevanceScore,
          },
        },

        {
          $sort: {
            _searchScore: -1,
            createdAt: -1,
            _id: -1,
          },
        },

        { $skip: (page - 1) * limit },
        { $limit: limit },

        {
          $lookup: {
            from: User.collection.name,
            localField: "author",
            foreignField: "_id",
            as: "author",
            pipeline: [
              {
                $project: {
                  fullName: 1,
                  username: 1,
                  profileImage: 1,
                },
              },
            ],
          },
        },

        {
          $unwind: {
            path: "$author",
            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $project: {
            author: 1,
            type: 1,
            title: 1,
            description: 1,
            coverImage: 1,
            images: 1,
            eventDetails: 1,
            donationDetails: 1,
            interestCount: 1,
            shareCount: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
      ]),

      Post.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        search,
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
    console.error("Search posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search posts.",
    });
  }
}
