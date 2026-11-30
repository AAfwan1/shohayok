"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiArrowUpRight,
  FiEdit3,
  FiShare2,
  FiTrash2,
} from "react-icons/fi";
import StatusBadge from "./StatusBadge";

export default function PostCard({
  post,
  onShare,
  onDelete,
  deletingId,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const postId = post._id;
  const isDeleting = deletingId === postId;
  const isEvent = post.type === "event";

  const image = post.coverImage || post.images?.[0];
  const details = isEvent ? post.eventDetails : post.donationDetails;

const viewUrl = isEvent
  ? `/events/${postId}`
  : `/explore/${postId}`;
  const date = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

  const handleDelete = async () => {
    setDeleteError("");

    try {
      await onDelete(postId);
      setConfirmDelete(false);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete post.");
    }
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
      <div className="relative h-48 shrink-0 overflow-hidden bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#176b45] shadow-sm">
          {isEvent ? "Event" : "Donation Request"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="break-words font-bold text-[#153b29]">
              {post.title}
            </h3>
            <p className="mt-1 text-xs text-gray-400">Created {date}</p>
          </div>

          <StatusBadge status={post.status} />
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
          {post.description}
        </p>

        {isEvent && details?.startAt && (
          <p className="mt-3 text-xs text-gray-500">
            Event date:{" "}
            {new Date(details.startAt).toLocaleDateString("en-BD")}
          </p>
        )}

        {details?.location && (
          <p className="mt-1 text-xs text-gray-500">
            Location: {details.location}
          </p>
        )}

        {!isEvent && details?.goalAmount != null && (
          <div className="mt-4 rounded-xl bg-[#f8faf7] p-3">
            <p className="text-xs text-gray-500">Fundraising goal</p>
            <p className="mt-1 text-lg font-bold text-[#153b29]">
              ৳{Number(details.goalAmount).toLocaleString("en-BD")}
            </p>
          </div>
        )}

        {post.status === "rejected" && post.rejectionReason && (
          <div className="mt-4 rounded-xl bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-700">
              Rejection reason
            </p>
            <p className="mt-1 text-sm text-red-600">
              {post.rejectionReason}
            </p>
          </div>
        )}

        <div className="mt-auto mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <Link
            href={viewUrl}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:underline"
          >
            View post <FiArrowUpRight />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={`/edit-post/${postId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce6dd] px-3 py-2 text-xs font-semibold text-[#176b45] transition hover:bg-[#edf5ee]"
            >
              <FiEdit3 size={14} />
              Edit
            </Link>

            <button
              type="button"
              onClick={() => onShare(post)}
              aria-label={`Share ${post.title}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dce6dd] text-[#176b45] transition hover:bg-[#edf5ee]"
            >
              <FiShare2 size={16} />
            </button>

            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={isDeleting}
              aria-label={`Delete ${post.title}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>

        {confirmDelete && (
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              Delete this post?
            </p>
            <p className="mt-1 text-xs text-red-600">
              This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-2 text-xs text-red-700">{deleteError}</p>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Confirm delete"}
              </button>

              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isDeleting}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}