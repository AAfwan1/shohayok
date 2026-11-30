
"use client";

import { useMemo, useState } from "react";
import { FiFilter, FiSearch, FiTrash2, FiX } from "react-icons/fi";
import useProfilePosts from "@/hook/useProfilePosts";
import PostCard from "./PostCard";
import EmptyState from "./EmptyState";

export default function MyPostsTab() {
  const {
    posts,
    loading,
    loadingMore,
    error,
    filter,
    setFilter,
    pagination,
    loadMore,
    removePost,
    deletingId,
  } = useProfilePosts({
    isOwnProfile: true,
    enabled: true,
  });

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesStatus =
        status === "all" || post.status === status;

      const matchesSearch =
        !query ||
        `${post.title || ""} ${post.description || ""}`
          .toLowerCase()
          .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [posts, status, search]);

  const handleShare = async (post) => {
    const url = `${window.location.origin}${
      post.type === "event"
        ? `/event/${post._id}`
        : `/explore/${post._id}`
    }`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.description || post.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // User cancelled sharing or browser sharing was unavailable.
    }
  };

  const handleDeleteRequest = (postId) => {
    setDeleteTarget(postId);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deletingId) return;

    try {
      await removePost(deleteTarget);
      setDeleteTarget(null);
    } catch {
      // The hook handles and exposes deletion errors.
    }
  };

  return (
    <section className="mt-8">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-[#153b29]">
          All your posts
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Search and filter your events and donation requests.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your posts..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176b45]"
          />
        </div>

        <div className="relative">
          <FiFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter by post type"
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-9 pr-8 text-sm text-gray-700 outline-none focus:border-[#176b45] sm:min-w-[160px]"
          >
            <option value="all">All types</option>
            <option value="event">Events</option>
            <option value="donation_request">Donation Requests</option>
          </select>
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
          className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#176b45] sm:min-w-[160px]"
        >
          <option value="all">All statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
      ) : filteredPosts.length ? (
        <>
          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onShare={handleShare}
                onDelete={handleDeleteRequest}
                deletingId={deletingId}
              />
            ))}
          </div>

          {pagination && pagination.page < pagination.pages && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-xl border border-[#176b45] px-6 py-3 text-sm font-semibold text-[#176b45] transition hover:bg-[#edf5ef] disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more posts"}
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={
            search || status !== "all" || filter !== "all"
              ? "No matching posts"
              : "You haven't created any posts yet"
          }
          description={
            search || status !== "all" || filter !== "all"
              ? "Try changing your search or filters."
              : "Your events and donation requests will appear here."
          }
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !deletingId && setDeleteTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-post-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                <FiTrash2 size={20} />
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={Boolean(deletingId)}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <FiX size={20} />
              </button>
            </div>

            <h3
              id="delete-post-title"
              className="text-lg font-bold text-gray-900"
            >
              Delete this post?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              This action cannot be undone. The post and its associated
              interest records will be deleted.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={Boolean(deletingId)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={Boolean(deletingId)}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
