
"use client";

export default function UserFilters({
  search,
  onSearchChange,
  role,
  onRoleChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
  onClearDates,
}) {
  return (
    <div className="space-y-3">
      {/* Search and role */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name, username, email or phone..."
          className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#238653]"
        />

        <select
          value={role}
          onChange={(event) => onRoleChange(event.target.value)}
          aria-label="Filter users by role"
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 outline-none focus:border-[#238653]"
        >
          <option value="all">All roles</option>
          <option value="user">Users</option>
          <option value="modaretor">Moderators</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {/* Registration date filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label className="mb-1.5 block text-xs font-semibold text-gray-500">
            Registered from
          </label>

          <input
            type="date"
            value={fromDate}
            onChange={(event) => onFromDateChange(event.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#238653]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <label className="mb-1.5 block text-xs font-semibold text-gray-500">
            Registered to
          </label>

          <input
            type="date"
            value={toDate}
            onChange={(event) => onToDateChange(event.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#238653]"
          />
        </div>

        {(fromDate || toDate) && (
          <button
            type="button"
            onClick={onClearDates}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            Clear dates
          </button>
        )}
      </div>
    </div>
  );
}
