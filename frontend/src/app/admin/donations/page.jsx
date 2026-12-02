"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminDonations } from "@/lib/adminFinanceApi";
import {
  money,
  formatDate,
  Status,
  FinanceHeader,
  FinanceStats,
  FinanceFilters,
  FinanceModal,
  Detail,
  EmptyState,
  Pagination,
} from "@/components/admin/finance/FinanceUI";

const PAGE_SIZE = 10;

export default function AdminDonationsPage() {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminDonations();
      const donations = Array.isArray(data)
        ? data
        : data?.donations || [];

      setRecords(donations);
    } catch (err) {
      setError(err.message || "Unable to load donations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((item) => {
      const created = new Date(item.createdAt);
      const validDate = !Number.isNaN(created.getTime());

      const matchesSearch =
        !query ||
        [
          item.transactionId,
          item.donor?.name,
          item.donor?.email,
          item.donor?.phone,
          item.donationRequest?.title,
        ].some((value) => String(value || "").toLowerCase().includes(query));

      const matchesStatus = !status || item.paymentStatus === status;
      const matchesMethod = !method || item.paymentMethod === method;

      const matchesFrom =
        !from ||
        (validDate && created >= new Date(`${from}T00:00:00`));

      const matchesTo =
        !to ||
        (validDate && created <= new Date(`${to}T23:59:59.999`));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMethod &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [records, search, status, method, from, to]);

  useEffect(() => setPage(1), [search, status, method, from, to]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const completed = records.filter(
    (item) => item.paymentStatus === "Completed"
  );

  const totalReceived = completed.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const stats = [
    { label: "Total donations", value: records.length },
    { label: "Successful donations", value: completed.length },
    { label: "Total received", value: money(totalReceived) },
    {
      label: "Pending payments",
      value: records.filter((item) => item.paymentStatus === "Pending").length,
    },
  ];

  return (
    <div className="space-y-5">
      <FinanceHeader
        title="Donations"
        description="View and review donation payment records."
      >
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#176b45] hover:bg-gray-50"
        >
          Refresh
        </button>
      </FinanceHeader>

      <FinanceStats items={stats} />

      <FinanceFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        method={method}
        setMethod={setMethod}
        from={from}
        setFrom={setFrom}
        to={to}
        setTo={setTo}
        statuses={["Pending", "Completed", "Failed", "Cancelled", "Refunded"]}
        methods={[{ value: "SSLCommerz", label: "SSLCommerz" }]}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-[#153b29]">Donation records</h2>
            <p className="mt-1 text-xs text-gray-400">
              {filtered.length} matching records
            </p>
          </div>
        </div>

        {loading || error ? (
          <EmptyState loading={loading} error={error} onRetry={load} />
        ) : visible.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Donor</th>
                    <th className="px-5 py-4">Donation request</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visible.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {item.donor?.name || "Unknown donor"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {item.donor?.email || "—"}
                        </p>
                      </td>
                      <td className="max-w-[220px] truncate px-5 py-4 text-gray-600">
                        {item.donationRequest?.title || "Deleted request"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-[#176b45]">
                        {money(item.amount)}
                      </td>
                      <td className="px-5 py-4">SSLCommerz</td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <Status value={item.paymentStatus} />
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="font-semibold text-[#176b45] hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              setPage={setPage}
            />
          </>
        )}
      </div>

      {selected && (
        <FinanceModal
          title="Donation details"
          onClose={() => setSelected(null)}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Detail label="Transaction ID" value={selected.transactionId} />
            <Detail label="Amount" value={money(selected.amount)} />
            <Detail label="Donor name" value={selected.donor?.name} />
            <Detail label="Donor email" value={selected.donor?.email} />
            <Detail label="Donor phone" value={selected.donor?.phone} />
            <Detail
              label="Donation request"
              value={selected.donationRequest?.title}
            />
            <Detail label="Payment method" value="SSLCommerz" />
            <Detail
              label="Payment status"
              value={selected.paymentStatus}
            />
            <Detail label="Created at" value={formatDate(selected.createdAt)} />
            <Detail label="Paid at" value={formatDate(selected.paidAt)} />
          </div>

          <div className="mt-3 rounded-xl bg-gray-50 p-3">
            <p className="text-xs text-gray-400">Donor note</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
              {selected.note || "No note provided."}
            </p>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Donation records are read-only here. Payment status must be updated
            by verified payment gateway callbacks.
          </p>
        </FinanceModal>
      )}
    </div>
  );
}