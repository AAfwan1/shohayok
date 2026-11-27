
import mongoose from "mongoose";
import User from "../models/User.js";

const OWN_PROFILE_FIELDS =
  "fullName username email phone profileImage coverImage location aboutYou emailVerified createdAt";

const PUBLIC_PROFILE_FIELDS =
  "fullName username profileImage coverImage location aboutYou createdAt";

const ALLOWED_FIELDS = [
  "fullName",
  "username",
  "location",
  "bio",
  "profileImage",
  "coverImage",
];

function formatProfile(user, includePrivate = false) {
  return {
    id: user._id,
    _id: user._id,
    fullName: user.fullName,
    username: user.username,
    profileImage: user.profileImage || "",
    coverImage: user.coverImage || "",
    location: user.location || "",
    bio: user.aboutYou || "",
    createdAt: user.createdAt,
    ...(includePrivate && {
      email: user.email,
      phone: user.phone,
      emailVerified: user.emailVerified,
    }),
  };
}

function isValidImageUrl(value) {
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
}

function validateProfileUpdates(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const updates = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.hasOwn(body, field)) {
      updates[field] = body[field];
    }
  }

  if (!Object.keys(updates).length) return null;

  if (updates.fullName !== undefined) {
    if (
      typeof updates.fullName !== "string" ||
      !updates.fullName.trim() ||
      updates.fullName.trim().length > 100
    ) return null;

    updates.fullName = updates.fullName.trim();
  }

  if (updates.username !== undefined) {
    if (
      typeof updates.username !== "string" ||
      !/^[a-z0-9_]{3,20}$/i.test(updates.username.trim())
    ) return null;

    updates.username = updates.username.trim().toLowerCase();
  }

  if (updates.location !== undefined) {
    if (
      typeof updates.location !== "string" ||
      updates.location.length > 150
    ) return null;

    updates.location = updates.location.trim();
  }

  if (updates.bio !== undefined) {
    if (
      typeof updates.bio !== "string" ||
      updates.bio.length > 500
    ) return null;

    updates.aboutYou = updates.bio.trim();
    delete updates.bio;
  }

  for (const field of ["profileImage", "coverImage"]) {
    if (updates[field] !== undefined) {
      if (
        typeof updates[field] !== "string" ||
        updates[field].length > 2048
      ) return null;

      updates[field] = updates[field].trim();

      if (!isValidImageUrl(updates[field])) return null;
    }
  }

  return updates;
}

export async function getMyProfile(req, res) {
  try {
    const user = await User.findById(req.user.id)
      .select(OWN_PROFILE_FIELDS)
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Unable to retrieve profile.",
      });
    }

    return res.json({
      success: true,
      data: { user: formatProfile(user, true) },
    });
  } catch (error) {
    console.error("Get own profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile.",
    });
  }
}

export async function updateMyProfile(req, res) {
  try {
    const updates = validateProfileUpdates(req.body);

    if (!updates) {
      return res.status(400).json({
        success: false,
        message: "Please check your profile information.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Unable to update profile.",
      });
    }

    Object.assign(user, updates);
    await user.save();

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      data: { user: formatProfile(user, true) },
    });
  } catch (error) {
    if (error.code === 11000 || error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Unable to update profile. Please review your information.",
      });
    }

    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
}

export async function getPublicProfile(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    const user = await User.findOne({
      _id: id,
      emailVerified: true,
    })
      .select(PUBLIC_PROFILE_FIELDS)
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    return res.json({
      success: true,
      data: { user: formatProfile(user) },
    });
  } catch (error) {
    console.error("Get public profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile.",
    });
  }
}
