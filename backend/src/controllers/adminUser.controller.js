
import mongoose from "mongoose";
import User from "../models/User.js";

const USER_FIELDS =
  "fullName username email phone profileImage location role emailVerified createdAt";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function parseDate(value) {
  if (!value) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return undefined;
  }

  return date;
}

export async function getAdminUsers(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const search = String(req.query.search || "").trim().slice(0, 100);
    const role = String(req.query.role || "").trim();

    const fromDate = parseDate(String(req.query.fromDate || ""));
    const toDate = parseDate(String(req.query.toDate || ""));

    if (fromDate === undefined || toDate === undefined) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format.",
      });
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        success: false,
        message: "From date cannot be later than to date.",
      });
    }

    const filter = {};

    if (["user", "admin", "modaretor"].includes(role)) {
      filter.role = role;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { fullName: regex },
        { username: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    if (fromDate || toDate) {
      filter.createdAt = {};

      if (fromDate) {
        filter.createdAt.$gte = fromDate;
      }

      if (toDate) {
        const exclusiveEnd = new Date(toDate);
        exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);
        filter.createdAt.$lt = exclusiveEnd;
      }
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(USER_FIELDS)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: {
        users: users.map((user) => ({
          ...user,
          id: user._id,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
}

export async function getAdminUserById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = await User.findById(req.params.id)
      .select(`${USER_FIELDS} aboutYou coverImage`)
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.json({
      success: true,
      data: {
        user: {
          ...user,
          id: user._id,
          bio: user.aboutYou || "",
        },
      },
    });
  } catch (error) {
    console.error("Admin user details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user.",
    });
  }
}

export async function updateAdminUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!["user", "modaretor"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role.",
      });
    }

    if (String(req.user.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { role } },
      { new: true, runValidators: true }
    )
      .select(USER_FIELDS)
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.json({
      success: true,
      message: "User role updated successfully.",
      data: {
        user: {
          ...user,
          id: user._id,
        },
      },
    });
  } catch (error) {
    console.error("Admin user role update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user role.",
    });
  }
}
