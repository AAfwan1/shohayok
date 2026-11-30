
import Link from "next/link";
import { FiInbox } from "react-icons/fi";

export default function EmptyState({
  title = "Nothing here yet",
  description = "There is no content to show right now.",
  actionLabel,
  actionHref,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 px-5 py-14 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl text-green-700">
        <FiInbox />
      </div>

      <h3 className="text-lg font-bold text-gray-900">{title}</h3>

      <p className="mt-2 max-w-sm text-sm text-gray-500">
        {description}
      </p>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
