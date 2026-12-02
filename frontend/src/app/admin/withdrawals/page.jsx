"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getAdminWithdrawals,
  processWithdrawal,
} from "@/lib/adminFinanceApi";
import {
  money,
  formatDate,
  paymentMethod,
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

export default function AdminWithdrawalsPage() {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [action, setAction] = useState("");
  const [payoutReference, setPayoutReference] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [moneySent, setMoneySent] = useState(false);
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminWithdrawals();
      setRecords(
        Array.isArray(data) ? data : data?.withdrawals || []
      );
    } catch (err) {
      setError(err.message || "Unable to load withdrawal requests.");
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
          item.withdrawalId,
          item.requester?.name,
          item.requester?.email,
          item.requester?.phone,
          item.donationRequest?.title,
          item.payoutReference,
        ].some((value) => String(value || "").toLowerCase().includes(query));

      const matchesStatus = !status || item.status === status;
      const matchesMethod = !method || item.payout?.method === method;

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

  const pending = records.filter((item) => item.status === "Pending");
  const approved = records.filter((item) => item.status === "Approved");
  const rejected = records.filter((item) => item.status === "Rejected");

  const stats = [
    { label: "Total requests", value: records.length },
    { label: "Pending requests", value: pending.length },
    { label: "Paid withdrawals", value: money(approved.reduce((sum, item) => sum + Number(item.amount || 0), 0)) },
    { label: "Rejected requests", value: rejected.length },
  ];

  const openDetails = (item) => {
    setSelected(item);
    setAction("");
    setPayoutReference("");
    setAdminNote("");
    setMoneySent(false);
    setActionError("");
  };

  const closeDetails = () => {
    if (saving) return;
    setSelected(null);
    setAction("");
    setActionError("");
  };

  const submitAction = async () => {
    if (!selected || !action || saving) return;

    if (action === "Approved") {
      if (!moneySent) {
        setActionError("Confirm that the money has already been sent.");
        return;
      }

      if (!payoutReference.trim()) {
        setActionError("Enter the payout transaction/reference ID.");
        return;
      }
    }

    setSaving(true);
    setActionError("");

    try {
      await processWithdrawal(selected._id, {
        status: action,
        ...(action === "Approved"
          ? { payoutReference: payoutReference.trim() }
          : {}),
        adminNote: adminNote.trim(),
      });

      setNotice(
        action === "Approved"
          ? "Payout recorded successfully."
          : "Withdrawal request rejected."
      );

      setSelected(null);
      setAction("");
      await load();
    } catch (err) {
      setActionError(err.message || "Unable to process this request.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <FinanceHeader
        title="Withdrawals"
        description="Review requests and record completed manual payouts."
      >
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#176b45] hover:bg-gray-50"
        >
          Refresh
        </button>
      </FinanceHeader>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
          <button type="button" onClick={() => setNotice("")}>×</button>
        </div>
      )}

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
        statuses={["Pending", "Approved", "Rejected"]}
        methods={[
          { value: "bkash", label: "bKash" },
          { value: "nagad", label: "Nagad" },
          { value: "bank_transfer", label: "Bank Transfer" },
        ]}
      />

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-[#153b29]">Withdrawal requests</h2>
          <p className="mt-1 text-xs text-gray-400">
            {filtered.length} matching requests
          </p>
        </div>

        {loading || error ? (
          <EmptyState loading={loading} error={error} onRetry={load} />
        ) : visible.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Requester</th>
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
                          {item.requester?.name || "Unknown user"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {item.requester?.email || "—"}
                        </p>
                      </td>
                      <td className="max-w-[220px] truncate px-5 py-4 text-gray-600">
                        {item.donationRequest?.title || "Deleted request"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-[#176b45]">
                        {money(item.amount)}
                      </td>
                      <td className="px-5 py-4">
                        {paymentMethod(item.payout?.method)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <Status value={item.status} />
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => openDetails(item)}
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
          title="Withdrawal details"
          onClose={closeDetails}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Detail label="Withdrawal ID" value={selected.withdrawalId} />
            <Detail label="Amount" value={money(selected.amount)} />
            <Detail label="Requester" value={selected.requester?.name} />
            <Detail label="Email" value={selected.requester?.email} />
            <Detail label="Phone" value={selected.requester?.phone} />
            <Detail
              label="Donation request"
              value={selected.donationRequest?.title}
            />
            <Detail
              label="Payment method"
              value={paymentMethod(selected.payout?.method)}
            />
            <Detail label="Account holder" value={selected.payout?.accountName} />
            {selected.payout?.method === "bank_transfer" ? (
              <>
                <Detail label="Bank" value={selected.payout?.bankName} />
                <Detail label="Account number" value={selected.payout?.accountNumber} />
                <Detail label="Branch" value={selected.payout?.branchName} />
              </>
            ) : (
              <Detail label="Wallet number" value={selected.payout?.walletNumber} />
            )}
            <Detail label="Status" value={selected.status} />
            <Detail label="Requested at" value={formatDate(selected.createdAt)} />
            <Detail label="Processed at" value={formatDate(selected.processedAt)} />
            <Detail label="Payout reference" value={selected.payoutReference} />
            <Detail label="Processed by" value={selected.admin?.name} />
          </div>

          <div className="mt-3 rounded-xl bg-gray-50 p-3">
            <p className="text-xs text-gray-400">Requester note</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
              {selected.note || "No note provided."}
            </p>
          </div>

          {selected.adminNote && (
            <div className="mt-3 rounded-xl bg-gray-50 p-3">
              <p className="text-xs text-gray-400">Admin note</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
                {selected.adminNote}
              </p>
            </div>
          )}

          {selected.status === "Pending" && (
            <div className="mt-5 border-t border-gray-100 pt-5">
              <h3 className="font-bold text-[#153b29]">Process request</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Send the money manually first. Only mark this request as
                approved after the payout is complete.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setAction("Approved");
                    setActionError("");
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
                    action === "Approved"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Record paid payout
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAction("Rejected");
                    setMoneySent(false);
                    setActionError("");
                  }}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
                    action === "Rejected"
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Reject request
                </button>
              </div>

              {action && (
                <div className="mt-4 space-y-3">
                  {action === "Approved" && (
                    <>
                      <label className="block text-sm font-medium text-gray-700">
                        Payout transaction/reference ID
                        <input
                          value={payoutReference}
                          onChange={(e) => setPayoutReference(e.target.value)}
                          placeholder="Enter bKash/Nagad/bank reference"
                          className="mt-1 h-11 w-full rounded-xl border border-gray-200 px-3 outline-none focus:border-[#238653]"
                        />
                      </label>

                      <label className="flex items-start gap-2 text-sm text-gray-600">
                        <input
                          type="checkbox"
                          checked={moneySent}
                          onChange={(e) => setMoneySent(e.target.checked)}
                          className="mt-1 accent-[#176b45]"
                        />
                        I confirm that the money has already been sent to the
                        requester.
                      </label>
                    </>
                  )}

                  <label className="block text-sm font-medium text-gray-700">
                    Admin note (optional)
                    <textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="Add an internal processing note..."
                      className="mt-1 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#238653]"
                    />
                  </label>

                  {actionError && (
                    <p className="text-sm text-red-600">{actionError}</p>
                  )}

                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setAction("");
                        setActionError("");
                      }}
                      className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={submitAction}
                      className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
                        action === "Approved"
                          ? "bg-[#176b45] hover:bg-[#125638]"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {saving
                        ? "Processing..."
                        : action === "Approved"
                          ? "Confirm payout recorded"
                          : "Confirm rejection"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </FinanceModal>
      )}
    </div>
  );
}