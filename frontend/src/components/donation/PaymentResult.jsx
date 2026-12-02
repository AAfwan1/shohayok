
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertCircle,
  FiHome,
  FiRefreshCw,
} from "react-icons/fi";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const money = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

export default function PaymentResult({ transaction, variant }) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const verifyPayment = useCallback(async () => {
    if (!transaction) {
      setError("Transaction ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/payments/verify/${encodeURIComponent(transaction)}`,
        { cache: "no-store" }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to verify this transaction.");
      }

      setPayment(data.data);
    } catch (err) {
      setError(err.message || "Unable to verify payment.");
    } finally {
      setLoading(false);
    }
  }, [transaction]);

  useEffect(() => {
    verifyPayment();
  }, [verifyPayment, attempt]);

  const status = payment?.status;
  const completed = status === "Completed";
  const failed = status === "Failed";
  const cancelled = status === "Cancelled";
  const pending = status === "Pending";

  let Icon = FiAlertCircle;
  let heading = "Payment status unavailable";
  let description =
    "We couldn't confirm your payment status. Please try again.";
  let iconStyle = "bg-gray-100 text-gray-500";

  if (completed) {
    Icon = FiCheckCircle;
    heading = "Donation successful!";
    description =
      "Your payment has been verified. Thank you for supporting this cause.";
    iconStyle = "bg-green-100 text-green-700";
  } else if (failed) {
    Icon = FiXCircle;
    heading = "Payment failed";
    description =
      "Your donation payment was not completed. You can return to the donation page and try again.";
    iconStyle = "bg-red-100 text-red-600";
  } else if (cancelled) {
    Icon = FiXCircle;
    heading = "Payment cancelled";
    description =
      "The payment was cancelled before completion. No successful donation was recorded.";
    iconStyle = "bg-orange-100 text-orange-600";
  } else if (pending) {
    Icon = FiClock;
    heading = "Payment is processing";
    description =
      "Your payment has not been confirmed yet. Please wait a little and check again.";
    iconStyle = "bg-amber-100 text-amber-700";
  }

  if (loading) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-green-100 border-t-[#176b45]" />
          <h1 className="mt-5 text-lg font-bold text-[#153b29]">
            Verifying your payment
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Please wait while we confirm your transaction with our server.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 text-center shadow-sm sm:p-9">
        <div
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${error ? "bg-amber-100 text-amber-700" : iconStyle}`}
        >
          {error ? <FiAlertCircle size={38} /> : <Icon size={38} />}
        </div>

        <h1 className="mt-6 text-2xl font-bold text-[#153b29]">
          {error ? "Unable to verify payment" : heading}
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {error
            ? error
            : payment
              ? description
              : "We couldn't find a matching transaction."}
        </p>

        {payment && !error && (
          <div className="mt-7 rounded-2xl bg-gray-50 p-4 text-left">
            <div className="flex justify-between gap-3 border-b border-gray-200 pb-3">
              <span className="text-sm text-gray-500">Amount</span>
              <strong className="text-sm text-[#153b29]">
                {money(payment.amount)}
              </strong>
            </div>

            <div className="flex justify-between gap-3 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">Donation for</span>
              <strong className="max-w-[65%] text-right text-sm text-[#153b29]">
                {payment.title}
              </strong>
            </div>

            <div className="flex justify-between gap-3 pt-3">
              <span className="text-sm text-gray-500">Status</span>
              <strong
                className={`text-sm ${
                  completed
                    ? "text-green-700"
                    : failed
                      ? "text-red-600"
                      : cancelled
                        ? "text-orange-600"
                        : "text-amber-700"
                }`}
              >
                {status}
              </strong>
            </div>

            <div className="mt-3 border-t border-gray-200 pt-3">
              <p className="text-xs text-gray-400">Transaction ID</p>
              <p className="mt-1 break-all text-xs font-medium text-gray-600">
                {payment.transactionId}
              </p>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3">
          {(error || pending || !payment) && (
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#125638]"
            >
              <FiRefreshCw />
              Check payment again
            </button>
          )}

          {failed || cancelled ? (
            <Link
              href="/explore"
              className="flex w-full items-center justify-center rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#125638]"
            >
              Back to donation requests
            </Link>
          ) : (
            <Link
              href="/"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-[#153b29] transition hover:bg-gray-50"
            >
              <FiHome />
              Go to homepage
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
