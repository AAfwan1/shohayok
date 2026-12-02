"use client";

export default function PostFilters({
  filters,
  onChange,
  onReset,
}) {
  const selectClass =
    "rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none transition focus:border-[#238653]";

  const inputClass =
    "min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none transition focus:border-[#238653]";

  return (
    <div className="mb-5 rounded-2xl border border-[#e8eee9] bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          placeholder="Search title or author..."
          className={`${inputClass} sm:col-span-2`}
        />

        <select
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
          className={selectClass}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={filters.type}
          onChange={(event) => onChange("type", event.target.value)}
          className={selectClass}
          aria-label="Filter by post type"
        >
          <option value="all">All types</option>
          <option value="event">Events</option>
          <option value="donation_request">Donation requests</option>
        </select>

        <input
          type="date"
          aria-label="From date"
          value={filters.fromDate}
          onChange={(event) => onChange("fromDate", event.target.value)}
          className={inputClass}
        />

        <input
          type="date"
          aria-label="To date"
          value={filters.toDate}
          onChange={(event) => onChange("toDate", event.target.value)}
          className={inputClass}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-gray-400">
          Filter posts by submission date.
        </p>

        <button
          type="button"
          onClick={onReset}
          className="rounded-lg px-3 py-2 text-xs font-semibold text-[#176b45] transition hover:bg-green-50"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}