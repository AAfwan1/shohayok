
import { Router } from "express";
import {
  createPost,
  getPosts,
  getMyPosts,
  getUserPosts,
  getPost,
  updatePost,
  deletePost,
  getModerationPosts,
  moderatePost,
  addInterest,
  removeInterest,
  getMyInterest,
  getInterestedUsers,
  sharePost,
} from "../controllers/post.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";
import { requireModeratorOrAdmin } from "../middleware/role.middleware.js";
import { searchPosts } from "../controllers/search.controller.js";

const router = Router();

// Public feed and profile posts
router.get("/", getPosts);

// Public search — keep before /:id
router.get("/search", searchPosts);

router.get("/user/:userId", getUserPosts);

// Authenticated user's posts
router.get("/mine", requireAuth, getMyPosts);

// Moderation: admin and moderator
router.get(
  "/moderation",
  requireAuth,
  requireModeratorOrAdmin,
  getModerationPosts
);

router.patch(
  "/:id/moderation",
  requireAuth,
  requireModeratorOrAdmin,
  moderatePost
);

// Create, update and delete
router.post("/", requireAuth, createPost);
router.patch("/:id", requireAuth, updatePost);
router.delete("/:id", requireAuth, deletePost);

// Event interests
router.put("/:id/interest", requireAuth, addInterest);
router.delete("/:id/interest", requireAuth, removeInterest);
router.get("/:id/interest", requireAuth, getMyInterest);
router.get("/:id/interests", requireAuth, getInterestedUsers);

// Sharing
router.post("/:id/share", sharePost);

// Single post — keep this after specific routes
router.get("/:id", getPost);

export default router;
