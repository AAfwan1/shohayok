"use client";

import { useDonations } from "@/hooks/useDonations";
import {
  FiHeart,
  FiCalendar,
  FiCreditCard,
  FiCheckCircle,
} from "react-icons/fi";

const money = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function DonationsTab() {
  const { summary, donations, loading, error } = useDonations();

  const totals = summary?.totals || {};

  return (
    <section className="mt-8">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-[#153b29]">
          Donation records
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Successful contributions received by your donation requests.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
          <p className="text-xs font-medium text-gray-500">Total received</p>
          <p className="mt-2 text-xl font-bold text-[#153b29]">
            {money(totals.raised)}
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
          <p className="text-xs font-medium text-gray-500">Reserved</p>
          <p className="mt-2 text-xl font-bold text-orange-700">
            {money(totals.reserved)}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:col-span-1">
          <p className="text-xs font-medium text-gray-500">Available</p>
          <p className="mt-2 text-xl font-bold text-blue-700">
            {money(totals.available)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
          Loading donation records...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : donations.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
          <FiHeart className="mx-auto text-3xl text-gray-300" />
          <h3 className="mt-3 font-semibold text-[#153b29]">
            No donations received yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Successful donations to your requests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {donations.map((donation) => (
            <div
              key={donation._id}
              className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <h3 className="font-semibold text-[#153b29]">
                    {donation.donationRequest?.title ||
                      "Donation request"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Donor: {donation.donor?.name || "Anonymous"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <FiCalendar />
                      {formatDate(donation.paidAt || donation.createdAt)}
                    </span>

                    <span className="flex items-center gap-1">
                      <FiCreditCard />
                      {donation.paymentMethod || "SSLCommerz"}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 sm:text-right">
                  <p className="text-lg font-bold text-[#176b45]">
                    +{money(donation.amount)}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    <FiCheckCircle />
                    Completed
                  </span>
                </div>
              </div>

              {donation.transactionId && (
                <p className="mt-3 break-all border-t border-gray-100 pt-3 text-xs text-gray-400">
                  Transaction: {donation.transactionId}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}