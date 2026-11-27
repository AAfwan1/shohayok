
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiInfo,
  FiArrowLeft,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

// Demo balances for each approved Donation Request.
const donationRequests = [
  {
    id: "request-1",
    title: "Medical Support for a Patient",
    balance: 20000,
  },
  {
    id: "request-2",
    title: "Education Support for Children",
    balance: 12000,
  },
];

export default function WithdrawalPage() {
  const [requests, setRequests] = useState([]);

  const [postId, setPostId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");

  const [accountName, setAccountName] = useState("");
  const [walletNumber, setWalletNumber] = useState("");

  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [branchName, setBranchName] = useState("");

  const [note, setNote] = useState("");

  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const formatMoney = (value) =>
    `৳${value.toLocaleString("en-BD")}`;

  // Calculate the remaining balance separately for each request.
  const getAvailableBalance = (selectedPostId) => {
    const selectedPost = donationRequests.find(
      (post) => post.id === selectedPostId
    );

    if (!selectedPost) return 0;

    const alreadyRequested = requests
      .filter(
        (request) =>
          request.postId === selectedPostId &&
          request.status !== "Rejected"
      )
      .reduce((total, request) => total + request.amount, 0);

    return Math.max(0, selectedPost.balance - alreadyRequested);
  };

  const totalAvailable = donationRequests.reduce(
    (total, post) => total + getAvailableBalance(post.id),
    0
  );

  const selectedBalance = getAvailableBalance(postId);

  const handlePostChange = (value) => {
    setPostId(value);
    setAmount("");
    setError("");
    setSent(false);
  };

  const handleMethodChange = (value) => {
    setMethod(value);
    setAccountName("");
    setWalletNumber("");
    setBankName("");
    setAccountNumber("");
    setBranchName("");
    setError("");
    setSent(false);
  };

  const handleAmountChange = (value) => {
    setAmount(value);
    setSent(false);

    const numericAmount = Number(value);

    if (value && numericAmount > selectedBalance) {
      setError(
        `You can withdraw a maximum of ${formatMoney(selectedBalance)} from this donation request.`
      );
    } else if (value && numericAmount <= 0) {
      setError("Enter a valid withdrawal amount.");
    } else {
      setError("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSent(false);

    const withdrawalAmount = Number(amount);

    if (!postId) {
      setError("Please select a donation request.");
      return;
    }

    if (!Number.isFinite(withdrawalAmount) || withdrawalAmount <= 0) {
      setError("Enter a valid withdrawal amount.");
      return;
    }

    if (withdrawalAmount > selectedBalance) {
      setError(
        `Your available balance for this request is ${formatMoney(selectedBalance)}. You cannot withdraw more than this amount.`
      );
      return;
    }

    if (!method) {
      setError("Please select a withdrawal method.");
      return;
    }

    if (!accountName.trim()) {
      setError("Enter the account holder name.");
      return;
    }

    if (method === "Bank Transfer") {
      if (!bankName.trim() || !accountNumber.trim() || !branchName.trim()) {
        setError("Please complete all bank account details.");
        return;
      }
    } else if (!walletNumber.trim()) {
      setError("Enter your mobile wallet number.");
      return;
    }

    const newRequest = {
      id: `WD-2026-${String(requests.length + 1).padStart(3, "0")}`,
      postId,
      amount: withdrawalAmount,
      method,
      accountName: accountName.trim(),
      walletNumber: walletNumber.trim(),
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      branchName: branchName.trim(),
      note: note.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      status: "Pending",
    };

    setRequests((previous) => [newRequest, ...previous]);

    setAmount("");
    setMethod("");
    setAccountName("");
    setWalletNumber("");
    setBankName("");
    setAccountNumber("");
    setBranchName("");
    setNote("");

    setSent(true);
  };

  return (
    <div className="container-shell max-w-3xl py-14">
      {/* Navigation */}
      <Link
        href="/user/id/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] transition hover:gap-3"
      >
        <FiArrowLeft />
        Back to Dashboard
      </Link>

      {/* Page heading */}
      <div>
        <span className="eyebrow">Fund management</span>

        <h1 className="mt-3 text-4xl font-black tracking-[-.05em]">
          Withdrawal requests.
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#748078]">
          Request a withdrawal from the funds raised through your approved
          donation requests.
        </p>
      </div>

      {/* Available balance */}
      <div className="mt-8">
        <div className="card p-5">
          <p className="text-xs text-[#748078]">
            Total available balance (demo)
          </p>

          <p className="mt-2 text-3xl font-black text-[#176b45]">
            {formatMoney(totalAvailable)}
          </p>
        </div>
      </div>

      {/* Withdrawal form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-2xl border border-[#e6ebe5] bg-white p-6 md:p-8"
      >
        <div>
          <h2 className="text-lg font-extrabold">
            New withdrawal request
          </h2>

          <p className="mt-1 text-xs text-[#879188]">
            Select which donation request you want to withdraw funds from.
          </p>
        </div>

        {/* Donation Request */}
        <div>
          <label className="form-label">Donation Request</label>

          <select
            required
            className="form-field"
            value={postId}
            onChange={(e) => handlePostChange(e.target.value)}
          >
            <option value="" disabled>
              Select an approved donation request
            </option>

            {donationRequests.map((post) => (
              <option key={post.id} value={post.id}>
                {post.title}
              </option>
            ))}
          </select>
        </div>

        {/* Selected request balance */}
        {postId && (
          <div className="rounded-xl border border-[#dce9df] bg-[#f3f8f3] p-4">
            <p className="text-xs font-medium text-[#748078]">
              Available for this donation request
            </p>

            <p className="mt-1 text-2xl font-black text-[#176b45]">
              {formatMoney(selectedBalance)}
            </p>

            <p className="mt-1 text-xs leading-5 text-[#748078]">
              You can withdraw up to this amount from the selected request.
            </p>
          </div>
        )}

        {/* Withdrawal amount */}
        <div>
          <label className="form-label">
            Withdrawal amount (৳)
          </label>

          <input
            required
            type="number"
            min="1"
            max={selectedBalance}
            step="1"
            value={amount}
            onChange={(e) => handleAmountChange(e.target.value)}
            disabled={!postId || selectedBalance <= 0}
            className="form-field"
            placeholder={
              postId
                ? "Enter withdrawal amount"
                : "Select a donation request first"
            }
          />

          {postId && (
            <button
              type="button"
              onClick={() => handleAmountChange(String(selectedBalance))}
              disabled={selectedBalance <= 0}
              className="mt-2 text-xs font-bold text-[#176b45] hover:underline disabled:opacity-40"
            >
              Withdraw maximum amount
            </button>
          )}
        </div>

        {/* Payment method */}
        <div>
          <label className="form-label">Withdrawal method</label>

          <select
            required
            className="form-field"
            value={method}
            onChange={(e) => handleMethodChange(e.target.value)}
          >
            <option value="" disabled>
              Select payment method
            </option>

            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        {/* Payment account details */}
        {method && (
          <>
            <div>
              <label className="form-label">
                Account holder name
              </label>

              <input
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="form-field"
                placeholder="Enter account holder name"
                maxLength={100}
              />
            </div>

            {/* Mobile wallet details */}
            {(method === "bKash" || method === "Nagad") && (
              <div>
                <label className="form-label">
                  {method} account number
                </label>

                <input
                  required
                  type="tel"
                  value={walletNumber}
                  onChange={(e) => setWalletNumber(e.target.value)}
                  className="form-field"
                  placeholder="Enter mobile wallet number"
                  maxLength={20}
                />
              </div>
            )}

            {/* Bank details */}
            {method === "Bank Transfer" && (
              <>
                <div>
                  <label className="form-label">Bank name</label>

                  <input
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="form-field"
                    placeholder="Enter bank name"
                    maxLength={100}
                  />
                </div>

                <div>
                  <label className="form-label">Account number</label>

                  <input
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="form-field"
                    placeholder="Enter bank account number"
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="form-label">Branch name</label>

                  <input
                    required
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="form-field"
                    placeholder="Enter bank branch"
                    maxLength={100}
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* Optional note */}
        <div>
          <label className="form-label">
            Note <span className="font-normal text-[#879188]">(Optional)</span>
          </label>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="form-field min-h-[110px] resize-y"
            placeholder="Write any additional information or instructions..."
            maxLength={500}
          />

          <p className="mt-1 text-right text-xs text-[#879188]">
            {note.length}/500 characters
          </p>
        </div>

        {/* Information */}
        <div className="flex gap-3 rounded-xl bg-[#fff7ed] p-4 text-[#a65a25]">
          <FiInfo className="mt-0.5 shrink-0" />

          <p className="text-xs leading-5">
            Withdrawal requests are reviewed by administrators. Your identity,
            donation request balance and payment details must be verified
            before funds are processed.
          </p>
        </div>

        {/* Validation error */}
        {error && (
          <p className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs font-semibold leading-5 text-red-600">
            <FiAlertCircle className="mt-0.5 shrink-0" />
            {error}
          </p>
        )}

        {/* Success message */}
        {sent && (
          <p className="flex items-center gap-2 rounded-lg bg-[#edf4ed] p-3 text-xs font-bold text-[#176b45]">
            <FiCheckCircle />
            Demo request submitted successfully. No money has been transferred.
          </p>
        )}

        <button
          type="submit"
          disabled={!postId || selectedBalance <= 0}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          Submit withdrawal request
        </button>
      </form>
    </div>
  );
}
