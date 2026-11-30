"use client";

export default function StatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();

  const styles = {
    approved: "bg-blue-50 text-blue-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
    processing: "bg-purple-50 text-purple-700",
    completed: "bg-green-50 text-green-700",
    successful: "bg-green-50 text-green-700",
  };

  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {label}
    </span>
  );
}