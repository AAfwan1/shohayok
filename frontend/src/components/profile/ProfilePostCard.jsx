
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  FiArrowUpRight,
  FiCalendar,
  FiMapPin,
  FiTarget,
  FiTrash2,
  FiEdit3,
  FiShare2,
  FiHeart,
} from "react-icons/fi";

import PostStatusBadge from "@/components/profile/PostStatusBadge";
import {
  addInterest,
  removeInterest,
} from "@/lib/postApi";

function formatDate(value) {
  if (!value) return "Date not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date not specified";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProfilePostCard({
  post,
  isOwnProfile,
  onDelete,
  deleting,
}) {
  const router = useRouter();

  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [interestLoading, setInterestLoading] = useState(false);
  const [isInterested, setIsInterested] = useState(
    Boolean(post.isInterested)
  );
  const [actionError, setActionError] = useState("");

  const isEvent = post.type === "event";
  const details = isEvent
    ? post.eventDetails || {}
    : post.donationDetails || {};

  const image = post.coverImage || post.images?.[0] || "";
  const location = details.location || details.address;
  const category = details.category;
  const postId = post._id;

  const detailsUrl = isEvent
    ? `/events/${postId}`
    : `/post/${postId}`;

  const handleShare = async () => {
    const url = `${window.location.origin}${detailsUrl}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.description || "View this post on Shohayok.",
          url,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      setActionError("Unable to share this post.");
    }
  };

  const handleInterest = async () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (interestLoading) return;

    setInterestLoading(true);
    setActionError("");

    try {
      if (isInterested) {
        await removeInterest(postId);
        setIsInterested(false);
      } else {
        await addInterest(postId);
        setIsInterested(true);
      }
    } catch (err) {
      setActionError(err.message || "Unable to update interest.");
    } finally {
      setInterestLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await onDelete(postId);
      setConfirmDelete(false);
    } catch {
      // Error is displayed by the posts section.
    }
  };

  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="group relative h-[190px] bg-[#edf3ed]">
        {image && (
          <Image
            src={image}
            alt={post.title || "Post image"}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-black text-[#176b45]">
          {isEvent ? "Event" : "Donation Request"}
        </span>

        {isOwnProfile && (
          <div className="absolute right-3 top-3">
            <PostStatusBadge status={post.status} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {category && (
          <p className="text-[10px] font-black uppercase tracking-widest text-[#c9434b]">
            {category}
          </p>
        )}

        <h3 className="mt-2 text-lg font-extrabold text-[#153b29]">
          {post.title}
        </h3>

        {post.description && (
          <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#748078]">
            {post.description}
          </p>
        )}

        <div className="mt-4 space-y-3">
          {location && (
            <p className="flex items-center gap-2 text-xs text-[#748078]">
              <FiMapPin className="shrink-0 text-[#176b45]" />
              {location}
            </p>
          )}

          {isEvent && details.startAt && (
            <p className="flex items-center gap-2 text-xs text-[#748078]">
              <FiCalendar className="shrink-0 text-[#176b45]" />
              {formatDate(details.startAt)}
            </p>
          )}

          {!isEvent && Number(details.goalAmount) > 0 && (
            <div className="rounded-xl border border-[#e5ece5] bg-[#f8faf7] p-3">
              <div className="flex items-center gap-2 text-[#176b45]">
                <FiTarget size={15} />
                <span className="text-[10px] font-bold uppercase">
                  Fundraising Goal
                </span>
              </div>

              <p className="mt-1 text-xl font-black text-[#153b29]">
                ৳{Number(details.goalAmount).toLocaleString("en-BD")}
              </p>
            </div>
          )}
        </div>

        {isOwnProfile && post.status === "rejected" && post.rejectionReason && (
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
            <p className="text-[10px] font-bold text-red-700">
              Review feedback
            </p>
            <p className="mt-1 text-xs leading-5 text-red-600">
              {post.rejectionReason}
            </p>
          </div>
        )}

        {actionError && (
          <p className="mt-3 text-xs text-red-600">{actionError}</p>
        )}

        <div className="mt-auto space-y-2 border-t border-[#edf0ec] pt-4">
          <Link
            href={detailsUrl}
            className="flex items-center justify-between rounded-xl bg-[#176b45] px-4 py-3 text-xs font-extrabold !text-white transition hover:bg-[#125638]"
          >
            <span className="!text-white">View Details</span>
            <FiArrowUpRight size={16} />
          </Link>

          {isOwnProfile ? (
            <>
              <Link
                href={`/edit-post/${postId}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#dce7dd] px-4 py-3 text-xs font-bold text-[#176b45] transition hover:bg-[#f3f8f3]"
              >
                <FiEdit3 size={14} />
                Edit Post
              </Link>

              {confirmDelete ? (
                <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                  <p className="text-xs font-semibold text-red-700">
                    Delete this post permanently?
                  </p>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {deleting ? "Deleting..." : "Confirm"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-xs font-bold text-red-600 transition hover:bg-red-50"
                >
                  <FiTrash2 size={14} />
                  Delete Post
                </button>
              )}
            </>
          ) : (
            <>
              {isEvent && (
                <button
                  type="button"
                  disabled={interestLoading}
                  onClick={handleInterest}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#dce7dd] px-4 py-3 text-xs font-bold text-[#176b45] transition hover:bg-[#f3f8f3] disabled:opacity-50"
                >
                  <FiHeart size={14} />
                  {interestLoading
                    ? "Please wait..."
                    : isInterested
                      ? "Remove Interest"
                      : "I'm Interested"}
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#dce7dd] px-4 py-3 text-xs font-bold text-[#176b45] transition hover:bg-[#f3f8f3]"
              >
                <FiShare2 size={14} />
                Share Post
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
