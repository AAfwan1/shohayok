
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FiPlus, FiRefreshCw } from "react-icons/fi";
import EmptyState from "./EmptyState";
import { getMyWithdrawals } from "@/lib/withdrawalApi";

const money = (value) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = {
  Pending: "bg-amber-50 text-amber-700",
  Approved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
};

const methodLabel = {
  bkash: "bKash",
  nagad: "Nagad",
  bank_transfer: "Bank Transfer",
};

export default function WithdrawalsTab({ userId }) {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWithdrawals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyWithdrawals();

      setWithdrawals(
        Array.isArray(data?.withdrawals) ? data.withdrawals : []
      );
    } catch (err) {
      setError(err.message || "Unable to load withdrawal records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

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

      {loading ? (
        <div className="rounded-2xl border border-[#e1ebe3] bg-white p-8 text-center text-sm text-gray-500">
          Loading withdrawal records...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-white p-6 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={fetchWithdrawals}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:text-[#125637]"
          >
            <FiRefreshCw size={14} /> Try again
          </button>
        </div>
      ) : withdrawals.length === 0 ? (
        <EmptyState
          title="No withdrawal requests yet"
          description="Your withdrawal history will appear here after you submit a withdrawal request."
        />
      ) : (
        <div className="space-y-3">
          {withdrawals.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-[#e1ebe3] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-semibold text-[#153b29]">
                    {item.donationRequest?.title || "Donation request"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    ID: {item.withdrawalId || item._id}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(item.createdAt)} ·{" "}
                    {methodLabel[item.payout?.method] ||
                      item.payout?.method ||
                      "—"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="text-lg font-bold text-[#176b45]">
                    {money(item.amount)}
                  </p>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyle[item.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.status || "Unknown"}
                  </span>
                </div>
              </div>

              {item.adminNote && (
                <p className="mt-3 border-t border-gray-100 pt-3 text-sm text-gray-500">
                  Admin note: {item.adminNote}
                </p>
              )}

              {item.payoutReference && (
                <p className="mt-2 text-xs text-gray-500">
                  Payout reference: {item.payoutReference}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
