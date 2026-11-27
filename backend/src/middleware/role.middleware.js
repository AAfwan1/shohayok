
import User from "../models/User.js";

export function requireModeratorOrAdmin(req, res, next) {
  User.findById(req.user.id)
    .select("role")
    .lean()
    .then((user) => {
      if (!user || !["admin", "modaretor"].includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "Permission denied.",
        });
      }

      req.user.role = user.role;
      return next();
    })
    .catch((error) => {
      console.error("Role authorization error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to process your request.",
      });
    });
}
