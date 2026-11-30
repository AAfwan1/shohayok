
"use client";

import useProfilePosts from "@/hook/useProfilePosts";
import ProfilePostCard from "@/components/profile/ProfilePostCard";

const FILTERS = [
  { label: "All Posts", value: "all" },
  { label: "Events", value: "event" },
  { label: "Donation Requests", value: "donation_request" },
];

export default function ProfilePosts({ userId, isOwnProfile }) {
  const {
    posts,
    loading,
    loadingMore,
    error,
    filter,
    setFilter,
    pagination,
    loadMore,
    refreshPosts,
    removePost,
    deletingId,
  } = useProfilePosts({ userId, isOwnProfile });

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[#153b29]">
            {isOwnProfile ? "My Posts" : "Posts"}
          </h2>

          <p className="mt-1 text-sm text-[#748078]">
            {isOwnProfile
              ? "Manage your events and donation requests."
              : "Explore this member's approved activities."}
          </p>
        </div>

        {isOwnProfile && (
          <a
            href="/create-post"
            className="rounded-xl bg-[#176b45] px-4 py-3 text-xs font-bold !text-white transition hover:bg-[#125638]"
          >
            + Create Post
          </a>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              filter === item.value
                ? "bg-[#176b45] text-white"
                : "border border-[#dce7dd] bg-white text-[#748078] hover:bg-[#edf5ee]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={refreshPosts}
            className="text-xs font-bold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="card h-[420px] animate-pulse overflow-hidden"
            >
              <div className="h-[190px] bg-[#eaf0e9]" />
              <div className="space-y-4 p-5">
                <div className="h-3 w-1/3 rounded bg-[#eaf0e9]" />
                <div className="h-5 w-3/4 rounded bg-[#eaf0e9]" />
                <div className="h-3 rounded bg-[#eaf0e9]" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <ProfilePostCard
                key={post._id}
                post={post}
                isOwnProfile={isOwnProfile}
                onDelete={removePost}
                deleting={deletingId === post._id}
              />
            ))}
          </div>

          {pagination?.pages > 1 && pagination.page < pagination.pages && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-xl border border-[#dce7dd] bg-white px-6 py-3 text-xs font-bold text-[#176b45] transition hover:bg-[#edf5ee] disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load More"}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-[#d8e2d8] bg-white py-16 text-center">
          <h3 className="font-extrabold text-[#153b29]">
            {isOwnProfile
              ? "You haven't created any posts yet"
              : "No posts available"}
          </h3>

          <p className="mt-2 text-sm text-[#748078]">
            {isOwnProfile
              ? "Share an event or donation request with your community."
              : "This member hasn't shared any approved activities yet."}
          </p>

          {isOwnProfile && (
            <a
              href="/create-post"
              className="mt-5 inline-flex rounded-xl bg-[#176b45] px-5 py-3 text-xs font-bold !text-white"
            >
              Create Your First Post
            </a>
          )}
        </div>
      )}
    </section>
  );
}
