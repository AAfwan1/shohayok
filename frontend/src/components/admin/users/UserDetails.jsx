
"use client";

export default function UserDetails({ user, loading, error, onClose }) {
  if (!user && !loading && !error) return null;

  const fields = [
    ["Full name", user?.fullName],
    ["Username", user?.username ? `@${user.username}` : "—"],
    ["Email", user?.email],
    ["Phone", user?.phone],
    ["Location", user?.location],
    ["Role", user?.role === "modaretor" ? "Moderator" : user?.role],
    ["Email verified", user?.emailVerified ? "Yes" : "No"],
    [
      "Joined",
      user?.createdAt
        ? new Date(user.createdAt).toLocaleString()
        : "—",
    ],
  ];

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
        aria-label="User details"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#153b29]">
              User details
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Account information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg px-2 py-1 text-xl text-gray-400 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="space-y-6 p-6">
          {loading && (
            <p className="py-8 text-center text-sm text-gray-500">
              Loading user details...
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          {user && !loading && (
            <>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-full bg-[#e2f0e6]">
                  {user.profileImage && (
                    <img
                      src={user.profileImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#153b29]">
                    {user.fullName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    @{user.username}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      {label}
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                      {value || "—"}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  About
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                  {user.bio || user.aboutYou || "No information provided."}
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
