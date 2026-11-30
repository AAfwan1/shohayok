
import Link from "next/link";
import { FiArrowLeft, FiSearch } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-white px-5 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-3xl font-bold text-green-700">
          S
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
          Error 404
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Page not found
        </h1>

        <p className="mx-auto mt-5 max-w-md text-gray-500">
          We couldn't find the page you're looking for. It may have been
          moved, removed, or the link may be incorrect.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            <FiArrowLeft />
            Back to Home
          </Link>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <FiSearch />
            Explore
          </Link>
        </div>
      </div>
    </main>
  );
}
