
"use client";

function getInitials(name = "User") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function RoleBadge({ role }) {
  const styles = {
    admin: "bg-purple-50 text-purple-700",
    modaretor: "bg-blue-50 text-blue-700",
    user: "bg-gray-100 text-gray-600",
  };

  const labels = {
    admin: "Admin",
    modaretor: "Moderator",
    user: "User",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[role] || styles.user
      }`}
    >
      {labels[role] || role}
    </span>
  );
}

function VerificationBadge({ verified }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        verified
          ? "bg-green-50 text-green-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {verified ? "Verified" : "Unverified"}
    </span>
  );
}

export default function UsersTable({
  users,
  loading,
  onViewDetails,
  onChangeRole,
  updatingUserId,
  currentUserId,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e8eee9] bg-white p-12 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-gray-200 border-t-[#238653]" />
        <p className="mt-3 text-sm text-gray-500">Loading users...</p>
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className="rounded-2xl border border-[#e8eee9] bg-white px-5 py-14 text-center">
        <p className="text-3xl text-gray-300">⌕</p>
        <p className="mt-2 font-semibold text-gray-700">No users found</p>
        <p className="mt-1 text-sm text-gray-400">
          Try another search or role filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e8eee9] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-[#f7faf7] text-xs uppercase text-gray-400">
            <tr>
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Phone</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Email status</th>
              <th className="px-5 py-4">Joined</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {users.map((user) => {
              const id = user._id || user.id;
              const isSelf = String(id) === String(currentUserId);
              const isAdmin = user.role === "admin";

              return (
                <tr
                  key={id}
                  className="transition hover:bg-[#f7faf7]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e2f0e6] text-xs font-bold text-[#176b45]">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(user.fullName)
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-gray-400">
                          @{user.username}
                        </p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {user.phone || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="px-5 py-4">
                    <VerificationBadge verified={user.emailVerified} />
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "—"}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onViewDetails(id)}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                      >
                        Details
                      </button>

                      {!isAdmin && !isSelf && (
                        <button
                          type="button"
                          disabled={updatingUserId === id}
                          onClick={() =>
                            onChangeRole(
                              id,
                              user.role === "modaretor" ? "user" : "modaretor"
                            )
                          }
                          className="rounded-lg bg-[#176b45] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#125537] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingUserId === id
                            ? "Saving..."
                            : user.role === "modaretor"
                              ? "Demote"
                              : "Promote"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
