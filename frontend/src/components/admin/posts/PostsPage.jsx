
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import useAdminPosts from "./hooks/useAdminPosts";
import PostFilters from "./PostFilters";
import PostsTable from "./PostsTable";
import { deletePost } from "@/lib/postApi";

export default function PostsPage() {
  const router = useRouter();

  const {
    posts,
    filters,
    pagination,
    page,
    loading,
    error,
    setPage,
    updateFilter,
    resetFilters,
    moderatePost,
  } = useAdminPosts();

  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  function handleView(post) {
    const id = post._id || post.id;

    if (post.type === "event") {
      router.push(`/events/${id}`);
    } else if (post.type === "donation_request") {
      router.push(`/explore/${id}`);
    }
  }

function handleEdit(post) {
  const id = post._id || post.id;
  router.push(`/edit-post/${id}`);
}

  async function handleDelete(post) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"?`
    );

    if (!confirmed) return;

    setActionError("");
    setActionLoading(true);

    try {
      await deletePost(post._id || post.id);
      window.location.reload();
    } catch (err) {
      setActionError(err.message || "Unable to delete this post.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleModeration(post, status) {
    if (status === post.status) return;

    let rejectionReason = "";

    if (status === "rejected") {
      rejectionReason = window.prompt(
        "Enter a reason for rejecting this post:"
      );

      if (rejectionReason === null) return;

      rejectionReason = rejectionReason.trim();

      if (!rejectionReason) {
        setActionError("A rejection reason is required.");
        return;
      }

      if (rejectionReason.length > 500) {
        setActionError("Rejection reason must be 500 characters or fewer.");
        return;
      }
    }

    setActionError("");
    setActionLoading(true);

    try {
      await moderatePost(post._id || post.id, status, rejectionReason);
    } catch (err) {
      setActionError(err.message || "Unable to update this post.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#153b29] sm:text-3xl">
            Posts & Events
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Search, filter and manage community posts and events.
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700">
          {pagination.total || 0} posts found
        </div>
      </div>

      <PostFilters
        filters={filters}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {actionError && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="ml-3 font-semibold"
          >
            ×
          </button>
        </div>
      )}

      <PostsTable
        posts={posts}
        loading={loading || actionLoading}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={handleModeration}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-gray-400">
          Page {pagination.page || page} of {Math.max(1, pagination.pages || 1)}
          {" · "}
          {pagination.total || 0} total posts
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading || actionLoading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            disabled={
              page >= (pagination.pages || 1) || loading || actionLoading
            }
            onClick={() =>
              setPage((current) =>
                Math.min(pagination.pages || 1, current + 1)
              )
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
