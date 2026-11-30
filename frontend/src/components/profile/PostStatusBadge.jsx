
const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function PostStatusBadge({ status }) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  const label =
    normalizedStatus.charAt(0).toUpperCase() +
    normalizedStatus.slice(1);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold ${STATUS_STYLES[normalizedStatus] || STATUS_STYLES.pending}`}
    >
      {label}
    </span>
  );
}
