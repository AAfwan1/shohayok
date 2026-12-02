"use client";

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value || "—"}
      </p>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PostDetails({ post, onClose }) {
  if (!post) return null;

  const author = post.author || {};
  const isEvent = post.type === "event";
  const details = isEvent
    ? post.eventDetails || {}
    : post.donationDetails || {};

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Post details"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#153b29]">
              Post details
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Review the submitted post information.
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg px-2 py-1 text-xl text-gray-400 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="space-y-5 p-6">
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              className="max-h-64 w-full rounded-xl bg-gray-50 object-cover"
            />
          )}

          <div>
            <h3 className="text-xl font-bold text-[#153b29]">
              {post.title}
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {post.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 rounded-xl bg-[#f7faf7] p-4 sm:grid-cols-2">
            <Field label="Author" value={author.fullName} />
            <Field label="Username" value={author.username} />
            <Field
              label="Type"
              value={isEvent ? "Event" : "Donation request"}
            />
            <Field label="Status" value={post.status} />
            <Field label="Submitted" value={formatDate(post.createdAt)} />
            <Field label="Last updated" value={formatDate(post.updatedAt)} />

            {isEvent ? (
              <>
                <Field label="Category" value={details.category} />
                <Field label="Location" value={details.location} />
                <Field label="Address" value={details.address} />
                <Field label="Starts" value={formatDate(details.startAt)} />
                <Field label="Ends" value={formatDate(details.endAt)} />
              </>
            ) : (
              <>
                <Field
                  label="Goal amount"
                  value={
                    details.goalAmount
                      ? `৳${Number(details.goalAmount).toLocaleString("en-BD")}`
                      : "—"
                  }
                />
                <Field label="Category" value={details.category} />
                <Field label="Location" value={details.location} />
                <Field label="Needed by" value={formatDate(details.neededBy)} />
              </>
            )}
          </div>

          {post.rejectionReason && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-red-500">
                Rejection reason
              </p>
              <p className="mt-1 text-sm text-red-700">
                {post.rejectionReason}
              </p>
            </div>
          )}

          {Array.isArray(post.images) && post.images.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#153b29]">
                Additional images
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {post.images.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Post image ${index + 1}`}
                    className="h-28 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}