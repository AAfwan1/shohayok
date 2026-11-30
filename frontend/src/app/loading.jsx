
export default function Loading() {
  return (
    <main className="min-h-[70vh] bg-white px-5 py-12">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mb-8 h-8 w-48 rounded-lg bg-gray-200" />

        <div className="mb-10 h-52 rounded-3xl bg-green-50 sm:h-72" />

        <div className="mb-6 h-6 w-40 rounded bg-gray-200" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-gray-100"
            >
              <div className="h-48 bg-gray-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 rounded bg-gray-200" />
                <div className="h-6 w-full rounded bg-gray-200" />
                <div className="h-4 w-3/4 rounded bg-gray-200" />
                <div className="h-2 rounded-full bg-gray-100" />
                <div className="h-10 rounded-xl bg-green-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
