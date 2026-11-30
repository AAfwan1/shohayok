"use client";

import { useCallback, useEffect, useState } from "react";
import { getMyPosts, getUserPosts, deletePost } from "@/lib/postApi";

const PAGE_SIZE = 9;

export default function useProfilePosts({
  userId,
  isOwnProfile,
  enabled = true,
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);

  const loadPosts = useCallback(
    async (nextPage = 1, append = false) => {
      if (!enabled || (!isOwnProfile && !userId)) return;

      append ? setLoadingMore(true) : setLoading(true);
      setError("");

      try {
        const result = isOwnProfile
          ? await getMyPosts({ page: nextPage, limit: PAGE_SIZE })
          : await getUserPosts(userId, {
              page: nextPage,
              limit: PAGE_SIZE,
            });

        setPosts((previous) =>
          append ? [...previous, ...result.posts] : result.posts
        );

        setPagination(result.pagination || null);
        setPage(nextPage);
      } catch (err) {
        setError(err.message || "Unable to load posts.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [enabled, isOwnProfile, userId]
  );

  useEffect(() => {
    if (!enabled) return;

    setPosts([]);
    setPage(1);
    setPagination(null);
    loadPosts(1, false);
  }, [enabled, loadPosts]);

  const loadMore = useCallback(() => {
    if (loadingMore || loading) return;

    const totalPages = Number(pagination?.pages || 1);
    if (page < totalPages) loadPosts(page + 1, true);
  }, [loadingMore, loading, pagination, page, loadPosts]);

  const removePost = useCallback(
    async (postId) => {
      if (!isOwnProfile || !postId) return;

      setDeletingId(postId);
      setError("");

      try {
        await deletePost(postId);
        setPosts((previous) =>
          previous.filter((post) => post._id !== postId)
        );
      } catch (err) {
        setError(err.message || "Unable to delete post.");
        throw err;
      } finally {
        setDeletingId(null);
      }
    },
    [isOwnProfile]
  );

  const filteredPosts =
    filter === "all"
      ? posts
      : posts.filter((post) => post.type === filter);

  return {
    posts: filteredPosts,
    totalPosts: posts.length,
    loading,
    loadingMore,
    error,
    filter,
    setFilter,
    pagination,
    loadMore,
    refreshPosts: () => loadPosts(1, false),
    removePost,
    deletingId,
  };
}