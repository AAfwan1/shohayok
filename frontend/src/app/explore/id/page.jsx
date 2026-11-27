
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiMapPin,
  FiCalendar,
  FiHeart,
  FiUser,
  FiCheckCircle,
} from "react-icons/fi";

const donation = {
  category: "Medical Support",
  title: "Help a Child Receive Urgent Medical Treatment",
  description: `A young child from a financially struggling family needs urgent medical treatment. The family is unable to manage the full medical expenses on their own.

Your support can help cover hospital expenses, medical tests, treatment, and necessary medicines. Every contribution brings this family one step closer to getting the care they need.

Even a small contribution can make a meaningful difference. Please consider supporting this family during this difficult time.`,
  image:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=85",
  location: "Dhaka, Bangladesh",
  date: "November 25, 2026",
  raised: 25000,
  goal: 50000,
  author: {
    name: "Rahim Ahmed",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
  },
};

export default function DonationDetailsPage() {
  const [form, setForm] = useState({
    amount: "",
    name: "",
    email: "",
    phone: "",
    note: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const raised = donation.raised;
  const goal = donation.goal;
  const remaining = Math.max(0, goal - raised);
  const progress = Math.min(100, (raised / goal) * 100);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Demo only: no payment or data submission yet.
    setSubmitted(true);
  };

  return (
    <main className="container-shell py-8 md:py-12">
      {/* BACK */}
      <Link
        href="/explore"
        className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#176b45] transition hover:text-[#153b29]"
      >
        <FiArrowLeft />
        Back to Explore
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
        {/* LEFT: DONATION DETAILS */}
        <div className="min-w-0">
          {/* IMAGE */}
          <div className="relative h-[260px] overflow-hidden rounded-2xl bg-[#eaf3ec] sm:h-[400px]">
            <Image
              src={donation.image}
              alt={donation.title}
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 100vw, 65vw"
              className="object-cover"
            />

            <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#176b45]">
              Donation Request
            </span>
          </div>

          {/* TITLE AND DETAILS */}
          <div className="mt-7">
            <p className="text-xs font-black uppercase tracking-widest text-[#c9434b]">
              {donation.category}
            </p>

            <h1 className="mt-3 text-2xl font-black leading-tight text-[#153b29] md:text-4xl">
              {donation.title}
            </h1>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-[#748078]">
              <span className="flex items-center gap-2">
                <FiMapPin className="text-[#176b45]" />
                {donation.location}
              </span>

              <span className="flex items-center gap-2">
                <FiCalendar className="text-[#176b45]" />
                {donation.date}
              </span>
            </div>

            {/* DESCRIPTION */}
            <section className="mt-8 border-t border-[#e8eee8] pt-7">
              <h2 className="text-lg font-extrabold text-[#153b29]">
                About This Request
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#66736a]">
                {donation.description}
              </p>
            </section>

            {/* AUTHOR */}
            <section className="mt-8 rounded-2xl border border-[#e5ece5] bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#879188]">
                Posted by
              </p>

              <div className="mt-4 flex items-center gap-3">
                <Image
                  src={donation.author.image}
                  alt={donation.author.name}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-full object-cover"
                />

                <div>
                  <p className="font-extrabold text-[#153b29]">
                    {donation.author.name}
                  </p>
                  <p className="mt-1 text-xs text-[#748078]">
                    Community member
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* RIGHT: DONATION SUMMARY AND FORM */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* FUNDRAISING PROGRESS */}
          <div className="rounded-2xl border border-[#e5ece5] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#176b45]">
              <FiHeart size={17} />
              <p className="text-xs font-bold uppercase tracking-wider">
                Fundraising Progress
              </p>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-[#748078]">
                Collected so far
              </p>
              <p className="mt-1 text-3xl font-black text-[#176b45]">
                ৳{raised.toLocaleString("en-BD")}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#879188]">
                  Still Needed
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#153b29]">
                  ৳{remaining.toLocaleString("en-BD")}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#879188]">
                  Goal
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#153b29]">
                  ৳{goal.toLocaleString("en-BD")}
                </p>
              </div>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#e8eee8]">
              <div
                className="h-full rounded-full bg-[#176b45] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs font-bold text-[#748078]">
              <span>{Math.round(progress)}% funded</span>
              <span>Goal progress</span>
            </div>
          </div>

          {/* DONATION FORM */}
          <div className="rounded-2xl border border-[#e5ece5] bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-black text-[#153b29]">
                Make a Donation
              </h2>
              <p className="mt-1 text-xs leading-5 text-[#748078]">
                Fill in your details to support this request.
              </p>
            </div>

            {submitted ? (
              <div className="rounded-xl border border-[#cfe8d7] bg-[#f0faf3] p-5 text-center">
                <FiCheckCircle
                  size={32}
                  className="mx-auto text-[#176b45]"
                />
                <h3 className="mt-3 font-extrabold text-[#153b29]">
                  Demo submission successful!
                </h3>
                <p className="mt-2 text-xs leading-5 text-[#748078]">
                  This is a frontend preview. No payment was made and
                  your information has not been saved.
                </p>

                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-bold text-[#176b45] underline"
                >
                  Submit another donation
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* AMOUNT */}
                <div>
                  <label
                    htmlFor="amount"
                    className="mb-2 block text-xs font-bold text-[#153b29]"
                  >
                    Donation Amount (৳)
                  </label>

                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="Enter donation amount"
                    className="w-full rounded-xl border border-[#e1e9e1] bg-[#fbfcfa] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                {/* NAME */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-xs font-bold text-[#153b29]"
                  >
                    Full Name
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#e1e9e1] bg-[#fbfcfa] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-bold text-[#153b29]"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-[#e1e9e1] bg-[#fbfcfa] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                {/* PHONE */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-bold text-[#153b29]"
                  >
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-[#e1e9e1] bg-[#fbfcfa] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                {/* NOTE */}
                <div>
                  <label
                    htmlFor="note"
                    className="mb-2 block text-xs font-bold text-[#153b29]"
                  >
                    Note <span className="font-normal text-[#879188]">(Optional)</span>
                  </label>

                  <textarea
                    id="note"
                    name="note"
                    rows={3}
                    value={form.note}
                    onChange={handleChange}
                    placeholder="Write a message..."
                    className="w-full resize-none rounded-xl border border-[#e1e9e1] bg-[#fbfcfa] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] px-4 py-3.5 text-sm font-extrabold !text-white transition hover:bg-[#125638] hover:!text-white"
                >
                  <FiHeart className="!text-white" />
                  <span className="!text-white">Continue</span>
                </button>

                <p className="text-center text-[10px] leading-4 text-[#879188]">
                  Demo form only. Payment processing will be added later.
                </p>
              </form>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
