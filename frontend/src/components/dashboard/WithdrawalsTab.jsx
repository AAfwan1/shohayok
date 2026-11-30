import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import EmptyState from "./EmptyState";

export default function WithdrawalsTab({ userId }) {
  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#153b29]">
            Withdrawal requests
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track your withdrawal requests.
          </p>
        </div>

        <Link
          href={`/user/${userId}/withdraw`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#125637]"
        >
          <FiPlus /> New withdrawal
        </Link>
      </div>

      <EmptyState
        title="Withdrawal records are not connected yet"
        description="Your withdrawal history and available balance will appear here when the backend endpoint is integrated."
      />
    </section>
  );
}