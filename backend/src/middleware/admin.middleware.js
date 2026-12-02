
import User from "../models/User.js";

export async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("role").lean();

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin permission required.",
      });
    }

    req.user.role = user.role;
    return next();
  } catch (error) {
    console.error("Admin authorization error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request.",
    });
  }
}
