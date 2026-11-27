
export function ProfileLoading() {
  return (
    <main className="min-h-screen bg-[#f8faf7] px-4 py-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-64 rounded-2xl bg-gray-200" />
        <div className="mt-8 h-10 w-64 rounded bg-gray-200" />
        <div className="mt-4 h-5 w-40 rounded bg-gray-200" />
        <div className="mt-8 h-20 rounded-xl bg-gray-200" />
      </div>
    </main>
  );
}

export function ProfileError() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#f8faf7] px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-[#183b2b]">
          Profile unavailable
        </h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          This profile may not exist or is currently unavailable.
        </p>
      </div>
    </main>
  );
}
