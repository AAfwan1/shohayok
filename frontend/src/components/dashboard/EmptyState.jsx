export default function EmptyState({
  title = "Nothing here yet",
  description = "Your information will appear here when available.",
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <p className="font-semibold text-[#153b29]">{title}</p>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}