"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAdminPosts,
  moderateAdminPost,
} from "@/lib/adminPostApi";

const initialFilters = {
  search: "",
  status: "all",
  type: "all",
  fromDate: "",
  toDate: "",
};

export default function useAdminPosts() {
  const [filters, setFilters] = useState(initialFilters);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters.search]);

  const updateFilter = useCallback((key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
    setPage(1);
  }, []);

  const refresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setLoading(true);
      setError("");

      try {
        const result = await getAdminPosts(
          {
            ...filters,
            search: debouncedSearch,
            page,
            limit: 10,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        setPosts(result.posts || []);
        setPagination(
          result.pagination || {
            page: 1,
            pages: 1,
            total: 0,
          }
        );
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Unable to load posts.");
        setPosts([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();

    return () => controller.abort();
  }, [
    filters.status,
    filters.type,
    filters.fromDate,
    filters.toDate,
    debouncedSearch,
    page,
    refreshKey,
  ]);

  const moderatePost = useCallback(
    async (postId, status, rejectionReason = "") => {
      await moderateAdminPost(postId, status, rejectionReason);
      refresh();
    },
    [refresh]
  );

  return {
    posts,
    filters,
    pagination,
    page,
    loading,
    error,
    setPage,
    updateFilter,
    resetFilters,
    refresh,
    moderatePost,
  };
}