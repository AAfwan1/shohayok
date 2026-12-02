
"use client";

export default function PostsTable({
  posts = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        Loading posts...
      </div>
    );
  }

  if (!posts.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        No posts found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-5 py-4 font-semibold">Image</th>
            <th className="px-5 py-4 font-semibold">Post</th>
            <th className="px-5 py-4 font-semibold">Author</th>
            <th className="px-5 py-4 font-semibold">Type</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 font-semibold">Created</th>
            <th className="px-5 py-4 font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {posts.map((post) => {
            const id = post._id || post.id;
            const image = post.coverImage || post.images?.[0];

            const author =
              post.author?.fullName ||
              post.author?.username ||
              "Unknown";

            const status = post.status || "pending";

            return (
              <tr
                key={id}
                className="transition hover:bg-green-50/40"
              >
                <td className="px-5 py-4">
                  {image ? (
                    <img
                      src={image}
                      alt={post.title || "Post cover"}
                      loading="lazy"
                      className="h-14 w-20 rounded-lg border border-gray-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                      No image
                    </div>
                  )}
                </td>

                <td className="max-w-[240px] px-5 py-4">
                  <p className="truncate font-semibold text-[#153b29]">
                    {post.title || "Untitled post"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    ID: {String(id).slice(-8)}
                  </p>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {author}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {post.type === "event"
                    ? "Event"
                    : "Donation request"}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                      status === "approved"
                        ? "bg-green-100 text-green-700"
                        : status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                  {post.createdAt
                    ? new Date(post.createdAt).toLocaleDateString()
                    : "—"}
                </td>

                <td className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onView?.(post)}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-[#153b29] hover:bg-green-50 hover:text-[#153b29]"
                    >
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit?.(post)}
                      className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete?.(post)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>

                    <select
                      value={status}
                      onChange={(event) =>
                        onStatusChange?.(post, event.target.value)
                      }
                      aria-label={`Change status for ${post.title || "post"}`}
                      className="cursor-pointer rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-700 outline-none transition focus:border-[#153b29] focus:ring-2 focus:ring-green-100"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approve</option>
                      <option value="rejected">Reject</option>
                    </select>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
