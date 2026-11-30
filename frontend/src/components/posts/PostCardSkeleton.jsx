
export default function PostCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="h-48 bg-gray-200" />

      <div className="space-y-4 p-5">
        <div className="h-4 w-24 rounded bg-gray-200" />
        <div className="h-6 w-4/5 rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-100" />
        <div className="h-4 w-2/3 rounded bg-gray-100" />
        <div className="h-2 w-full rounded-full bg-gray-100" />
        <div className="flex items-center justify-between">
          <div className="h-8 w-24 rounded-lg bg-gray-100" />
          <div className="h-8 w-20 rounded-lg bg-green-100" />
        </div>
      </div>
    </div>
  );
}
