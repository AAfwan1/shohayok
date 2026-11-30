
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiUsers,
  FiCalendar,
  FiChevronDown,
  FiExternalLink,
  FiRefreshCw,
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";

import { getMyPosts, getInterestedUsers } from "@/lib/postApi";

const PAGE_SIZE = 9;
const INTEREST_PAGE_SIZE = 10;

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function UserAvatar({ user }) {
  const name = user?.fullName || user?.username || "User";

  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#edf5ef]">
      {user?.profileImage ? (
        <Image
          src={user.profileImage}
          alt={name}
          fill
          sizes="48px"
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-[#176b45]">
          {name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

function EmptyMessage({ title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-[#dce8df] bg-[#fafcf9] px-5 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5ef]">
        <FiUsers className="text-xl text-[#176b45]" />
      </div>

      <h3 className="font-semibold text-[#153b29]">{title}</h3>

      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function InterestedPeopleTab() {
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState({});
  const [selectedPost, setSelectedPost] = useState("all");

  const [loading, setLoading] = useState(true);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  const [error, setError] = useState("");

  const [postPage, setPostPage] = useState(1);
  const [postPagination, setPostPagination] = useState(null);

  const eventPosts = useMemo(
    () => posts.filter((post) => post.type === "event"),
    [posts]
  );

  const fetchInterests = useCallback(async (postList) => {
    const results = await Promise.allSettled(
      postList.map(async (post) => {
        const result = await getInterestedUsers(post._id, {
          page: 1,
          limit: INTEREST_PAGE_SIZE,
        });

        return {
          postId: post._id,
          users: result.users || [],
          pagination: result.pagination || null,
          error: "",
        };
      })
    );

    const nextGroups = {};

    results.forEach((result, index) => {
      const postId = postList[index]._id;

      if (result.status === "fulfilled") {
        nextGroups[postId] = result.value;
      } else {
        nextGroups[postId] = {
          postId,
          users: [],
          pagination: null,
          error:
            result.reason?.message ||
            "Unable to load interested people.",
        };
      }
    });

    setGroups((previous) => ({
      ...previous,
      ...nextGroups,
    }));
  }, []);

  const loadPosts = useCallback(
    async (page = 1, append = false) => {
      if (append) {
        setLoadingMorePosts(true);
      } else {
        setLoading(true);
        setError("");
        setGroups({});
      }

      try {
        const result = await getMyPosts({
          page,
          limit: PAGE_SIZE,
        });

        const newPosts = result.posts || [];

        setPosts((previous) =>
          append ? [...previous, ...newPosts] : newPosts
        );

        setPostPage(page);
        setPostPagination(result.pagination || null);

        const newEventPosts = newPosts.filter(
          (post) => post.type === "event"
        );

        if (newEventPosts.length) {
          await fetchInterests(newEventPosts);
        }
      } catch (err) {
        setError(err.message || "Unable to load your posts.");
      } finally {
        setLoading(false);
        setLoadingMorePosts(false);
      }
    },
    [fetchInterests]
  );

  useEffect(() => {
    loadPosts(1);
  }, [loadPosts]);

  const loadMoreUsers = async (postId) => {
    const group = groups[postId];

    if (!group?.pagination) return;

    const nextPage = Number(group.pagination.page || 1) + 1;

    if (nextPage > Number(group.pagination.pages || 1)) return;

    setGroups((previous) => ({
      ...previous,
      [postId]: {
        ...previous[postId],
        loadingMore: true,
      },
    }));

    try {
      const result = await getInterestedUsers(postId, {
        page: nextPage,
        limit: INTEREST_PAGE_SIZE,
      });

      setGroups((previous) => ({
        ...previous,
        [postId]: {
          ...previous[postId],
          users: [
            ...(previous[postId]?.users || []),
            ...(result.users || []),
          ],
          pagination: result.pagination || null,
          loadingMore: false,
          error: "",
        },
      }));
    } catch (err) {
      setGroups((previous) => ({
        ...previous,
        [postId]: {
          ...previous[postId],
          loadingMore: false,
          error: err.message || "Unable to load more users.",
        },
      }));
    }
  };

  const visiblePosts =
    selectedPost === "all"
      ? eventPosts
      : eventPosts.filter((post) => post._id === selectedPost);

  const totalInterested = Object.values(groups).reduce(
    (total, group) => total + Number(group.pagination?.total || 0),
    0
  );

  const hasMorePosts =
    postPage < Number(postPagination?.pages || 1);

  if (loading) {
    return (
      <section className="mt-8 flex min-h-60 items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <FiLoader className="animate-spin text-lg text-[#176b45]" />
          Loading interested people...
        </div>
      </section>
    );
  }

  if (error && posts.length === 0) {
    return (
      <section className="mt-8 rounded-2xl border border-red-100 bg-white p-6">
        <div className="flex items-center gap-2 font-semibold text-red-700">
          <FiAlertCircle />
          Unable to load interested people
        </div>

        <p className="mt-2 text-sm text-gray-500">{error}</p>

        <button
          type="button"
          onClick={() => loadPosts(1)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#176b45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#125638]"
        >
          <FiRefreshCw size={15} />
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="mt-8 space-y-5">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#153b29]">
            Interested People
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            See who's interested in your events.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl bg-[#edf5ef] px-3 py-2">
          <FiUsers className="text-[#176b45]" size={17} />
          <span className="text-sm font-semibold text-[#176b45]">
            {totalInterested} interests
          </span>
        </div>
      </div>

      {/* Post filter */}
      <div className="rounded-2xl border border-[#e1ebe3] bg-white p-4 shadow-sm">
        <label
          htmlFor="interest-post-filter"
          className="mb-2 block text-sm font-semibold text-[#153b29]"
        >
          Filter by post
        </label>

        <div className="relative">
          <select
            id="interest-post-filter"
            value={selectedPost}
            onChange={(event) => setSelectedPost(event.target.value)}
            className="w-full appearance-none rounded-xl border border-[#dce8df] bg-[#fafcf9] px-4 py-3 pr-10 text-sm font-medium text-[#153b29] outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
          >
            <option value="all">All my events</option>

            {eventPosts.map((post) => (
              <option key={post._id} value={post._id}>
                {post.title}
              </option>
            ))}
          </select>

          <FiChevronDown
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />
        </div>
      </div>

      {/* No event posts */}
      {eventPosts.length === 0 && (
        <EmptyMessage
          title="No event posts found"
          description="Create an event to start receiving interested people."
        />
      )}

      {/* No selected posts */}
      {eventPosts.length > 0 && visiblePosts.length === 0 && (
        <EmptyMessage
          title="No event selected"
          description="Choose one of your events from the filter."
        />
      )}

      {/* Post groups */}
      {visiblePosts.map((post) => {
        const group = groups[post._id];
        const users = group?.users || [];
        const total = group?.pagination?.total ?? users.length;

        return (
          <article
            key={post._id}
            className="overflow-hidden rounded-2xl border border-[#e1ebe3] bg-white shadow-sm"
          >
            {/* Post heading */}
            <div className="flex flex-col gap-3 border-b border-[#edf1ed] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#176b45]">
                  Event
                </span>

                <h3 className="mt-1 break-words font-bold text-[#153b29]">
                  {post.title}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {total} {total === 1 ? "person is" : "people are"} interested
                </p>
              </div>

              <Link
                href={`/event/${post._id}`}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-[#edf5ef] px-3 py-2 text-xs font-semibold text-[#176b45] transition hover:bg-[#e1efe4] sm:self-center"
              >
                View event
                <FiExternalLink size={14} />
              </Link>
            </div>

            {/* Interested users */}
            <div className="p-4 sm:p-5">
              {!group && (
                <div className="flex items-center gap-2 py-5 text-sm text-gray-500">
                  <FiLoader className="animate-spin text-[#176b45]" />
                  Loading interested people...
                </div>
              )}

              {group?.error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <p>{group.error}</p>

                  <button
                    type="button"
                    onClick={() => fetchInterests([post])}
                    className="mt-2 font-semibold underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {group && !group.error && users.length === 0 && (
                <p className="py-5 text-center text-sm text-gray-500">
                  Nobody has shown interest in this event yet.
                </p>
              )}

              {users.length > 0 && (
                <div className="divide-y divide-[#edf1ed]">
                  {users.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <UserAvatar user={user} />

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/user/${user._id}`}
                          className="block truncate text-sm font-semibold text-[#153b29] transition hover:text-[#176b45]"
                        >
                          {user.fullName || user.username || "User"}
                        </Link>

                        {user.username && (
                          <p className="truncate text-xs text-gray-500">
                            @{user.username}
                          </p>
                        )}

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                          <FiCalendar size={12} />
                          Interested on {formatDate(user.interestedAt)}
                        </p>
                      </div>

                      <Link
                        href={`/user/${user._id}`}
                        aria-label={`View ${user.fullName || "user"} profile`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-[#edf5ef] hover:text-[#176b45]"
                      >
                        <FiExternalLink size={16} />
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {/* Per-post user pagination */}
              {group?.pagination &&
                group.pagination.page < group.pagination.pages && (
                  <button
                    type="button"
                    disabled={group.loadingMore}
                    onClick={() => loadMoreUsers(post._id)}
                    className="mt-5 w-full rounded-xl border border-[#dce8df] px-4 py-3 text-sm font-semibold text-[#176b45] transition hover:bg-[#edf5ef] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {group.loadingMore
                      ? "Loading..."
                      : "Load more interested people"}
                  </button>
                )}
            </div>
          </article>
        );
      })}

      {/* Post pagination */}
      {hasMorePosts && selectedPost === "all" && (
        <button
          type="button"
          disabled={loadingMorePosts}
          onClick={() => loadPosts(postPage + 1, true)}
          className="w-full rounded-xl border border-[#dce8df] bg-white px-4 py-3 text-sm font-semibold text-[#176b45] shadow-sm transition hover:bg-[#edf5ef] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingMorePosts ? "Loading more events..." : "Load more events"}
        </button>
      )}

      {error && posts.length > 0 && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </section>
  );
}
