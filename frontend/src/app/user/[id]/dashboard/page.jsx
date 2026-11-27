
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiArrowUpRight,
  FiCalendar,
  FiHeart,
  FiPlus,
  FiUsers,
  FiCreditCard,
  FiFilter,
  FiSearch,
  FiEdit3,
  FiShare2,
} from "react-icons/fi";

const stats = [
  {
    label: "Total posts",
    value: "12",
    note: "Events and donation requests",
    icon: FiCalendar,
  },
  {
    label: "Interested people",
    value: "248",
    note: "Across your posts",
    icon: FiUsers,
  },
  {
    label: "Total donations",
    value: "৳48,500",
    note: "Successful donations",
    icon: FiHeart,
  },
  {
    label: "Available balance",
    value: "৳32,000",
    note: "Available to withdraw",
    icon: FiCreditCard,
  },
];

const posts = [
  {
    id: 1,
    title: "Winter Clothes Distribution",
    category: "Event",
    status: "Approved",
    interested: 112,
    donations: 0,
    target: 0,
    date: "Nov 20, 2026",
    image:
      "https://images.unsplash.com/photo-1489686995744-f47e995ffe61?w=900&q=85",
    description:
      "Helping families in need by distributing warm clothes during winter.",
  },
  {
    id: 2,
    title: "Medical Support for a Patient",
    category: "Donation Request",
    status: "Approved",
    interested: 86,
    donations: 24500,
    target: 40000,
    date: "Nov 22, 2026",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&q=85",
    description:
      "Supporting a patient with essential medical treatment and expenses.",
  },
  {
    id: 3,
    title: "Education Support for Children",
    category: "Donation Request",
    status: "Pending",
    interested: 0,
    donations: 24000,
    target: 50000,
    date: "Nov 24, 2026",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=85",
    description:
      "Helping children from underprivileged families continue their education.",
  },
];

const interestedPeople = [
  {
    id: 1,
    name: "Nusrat Jahan",
    username: "@nusrat.j",
    post: "Winter Clothes Distribution",
    postId: 1,
    date: "2 hours ago",
    avatar: "https://i.pravatar.cc/100?img=47",
  },
  {
    id: 2,
    name: "Rahim Ahmed",
    username: "@rahim.ahmed",
    post: "Medical Support for a Patient",
    postId: 2,
    date: "5 hours ago",
    avatar: "https://i.pravatar.cc/100?img=12",
  },
  {
    id: 3,
    name: "Sadia Islam",
    username: "@sadia.islam",
    post: "Education Support for Children",
    postId: 3,
    date: "Yesterday",
    avatar: "https://i.pravatar.cc/100?img=44",
  },
];

const donations = [
  {
    id: "SHY-2026-001",
    donor: "Arif Hossain",
    avatar: "https://i.pravatar.cc/100?img=11",
    post: "Medical Support for a Patient",
    amount: 5000,
    date: "Nov 24, 2026",
    status: "Successful",
  },
  {
    id: "SHY-2026-002",
    donor: "Anonymous",
    avatar: null,
    post: "Education Support for Children",
    amount: 10000,
    date: "Nov 23, 2026",
    status: "Successful",
  },
  {
    id: "SHY-2026-003",
    donor: "Maliha Rahman",
    avatar: "https://i.pravatar.cc/100?img=44",
    post: "Medical Support for a Patient",
    amount: 2500,
    date: "Nov 22, 2026",
    status: "Successful",
  },
];

const withdrawalRequests = [
  {
    id: "WD-2026-001",
    amount: 5000,
    method: "bKash",
    account: "01XXXXXXXXX",
    date: "Nov 24, 2026",
    status: "Pending",
  },
  {
    id: "WD-2026-002",
    amount: 3000,
    method: "Nagad",
    account: "01XXXXXXXXX",
    date: "Nov 18, 2026",
    status: "Approved",
  },
  {
    id: "WD-2026-003",
    amount: 2000,
    method: "Bank Transfer",
    account: "**** 4521",
    date: "Nov 10, 2026",
    status: "Completed",
  },
];

const tabs = [
  "Overview",
  "My Posts",
  "Interested People",
  "Donations",
  "Withdrawals",
];

const money = (amount) => `৳${amount.toLocaleString("en-BD")}`;

function SectionTitle({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-bold text-[#153b29]">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Approved: "bg-blue-50 text-blue-700",
    Pending: "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-700",
    Processing: "bg-purple-50 text-purple-700",
    Completed: "bg-green-50 text-green-700",
    Successful: "bg-green-50 text-green-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="relative w-full sm:max-w-sm">
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176b45]"
      />
    </div>
  );
}

function FilterSelect({ value, onChange, options, placeholder }) {
  return (
    <div className="relative w-full sm:w-auto">
      <FiFilter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder || "Filter"}
        className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-9 pr-8 text-sm text-gray-700 outline-none focus:border-[#176b45] sm:min-w-[160px]"
      >
        {options.map((option) => (
          <option
            key={option.value ?? option}
            value={option.value ?? option}
          >
            {option.label ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}

function PostCard({ post, onShare }) {
  const progress =
    post.target > 0
      ? Math.min((post.donations / post.target) * 100, 100)
      : 0;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md">
      {/* Post image */}
      <div className="relative h-48 shrink-0 overflow-hidden bg-gray-100">
        <img
          src={post.image}
          alt={post.title}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />

        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#176b45] shadow-sm">
          {post.category}
        </span>
      </div>

      {/* Post content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="break-words font-bold text-[#153b29]">
              {post.title}
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Created {post.date}
            </p>
          </div>

          <StatusBadge status={post.status} />
        </div>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {post.description}
        </p>

        {/* Post statistics */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#f8faf7] p-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <FiUsers />
              Interested
            </div>

            <p className="mt-1 text-lg font-bold text-[#153b29]">
              {post.interested}
            </p>
          </div>

          <div className="rounded-xl bg-[#f8faf7] p-3">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <FiHeart />
              Donations
            </div>

            <p className="mt-1 text-lg font-bold text-[#153b29]">
              {money(post.donations)}
            </p>
          </div>
        </div>

        {/* Donation Request progress */}
        {post.category === "Donation Request" && post.target > 0 && (
          <div className="mt-4">
            <div className="mb-2 flex justify-between text-xs text-gray-500">
              <span>Fundraising progress</span>
              <span>{Math.round(progress)}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#176b45]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              {money(post.donations)} of {money(post.target)}
            </p>
          </div>
        )}

        {/* Actions always stay at the bottom */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 mt-6">
          <Link
            href={`/explore?post=${post.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:underline"
          >
            View post <FiArrowUpRight />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={`/create-post?edit=${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce6dd] px-3 py-2 text-xs font-semibold text-[#176b45] transition hover:bg-[#edf5ee]"
            >
              <FiEdit3 size={14} />
              Edit
            </Link>

            <button
              type="button"
              onClick={() => onShare(post)}
              aria-label={`Share ${post.title}`}
              title="Share post"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dce6dd] text-[#176b45] transition hover:bg-[#edf5ee]"
            >
              <FiShare2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function UserDashboardPage() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [postCategory, setPostCategory] = useState("All");
  const [postStatus, setPostStatus] = useState("All");
  const [postSearch, setPostSearch] = useState("");

  const [interestedPost, setInterestedPost] = useState("All");
  const [interestedSearch, setInterestedSearch] = useState("");

  const [donationSearch, setDonationSearch] = useState("");

  const [withdrawalStatus, setWithdrawalStatus] = useState("All");
  const [withdrawalSearch, setWithdrawalSearch] = useState("");

  const totalDonations = donations.reduce(
    (total, item) => total + item.amount,
    0
  );

  const handleSharePost = async (post) => {
    const postUrl = `${window.location.origin}/explore?post=${post.id}`;

    const shareData = {
      title: post.title,
      text: `${post.title}\n\n${post.description}`,
      url: postUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text}\n\n${postUrl}`
        );
      }
    } catch {
      // Sharing was cancelled or unavailable.
    }
  };

  const filteredPosts = posts.filter(
    (post) =>
      (postCategory === "All" || post.category === postCategory) &&
      (postStatus === "All" || post.status === postStatus) &&
      `${post.title} ${post.description}`
        .toLowerCase()
        .includes(postSearch.toLowerCase())
  );

  const filteredInterested = interestedPeople.filter(
    (person) =>
      (interestedPost === "All" ||
        String(person.postId) === interestedPost) &&
      `${person.name} ${person.username} ${person.post}`
        .toLowerCase()
        .includes(interestedSearch.toLowerCase())
  );

  const filteredDonations = donations.filter((donation) =>
    `${donation.donor} ${donation.id} ${donation.post}`
      .toLowerCase()
      .includes(donationSearch.toLowerCase())
  );

  const filteredWithdrawals = withdrawalRequests.filter(
    (request) =>
      (withdrawalStatus === "All" ||
        request.status === withdrawalStatus) &&
      `${request.id} ${request.method} ${request.account}`
        .toLowerCase()
        .includes(withdrawalSearch.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#f8faf7] pb-16">
      {/* Header */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#176b45]">
              <span className="h-2 w-2 rounded-full bg-[#176b45]" />
              Personal dashboard
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#153b29]">
              Welcome back, Sarah!
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your events, donation requests and community impact.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/create-post"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#125637]"
            >
              <FiPlus /> Create post
            </Link>

            <Link
              href="/user/id/withdraw"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#176b45] bg-white px-5 py-3 text-sm font-semibold !text-[#176b45] transition hover:bg-[#edf5ef]"
            >
              <FiCreditCard /> Withdraw
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf5ef] text-[#176b45]">
                    <Icon size={20} />
                  </div>

                  <FiArrowUpRight className="text-gray-300" size={19} />
                </div>

                <p className="mt-5 text-sm text-gray-500">{stat.label}</p>

                <p className="mt-1 text-2xl font-extrabold text-[#153b29]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-gray-400">{stat.note}</p>
              </div>
            );
          })}
        </div>

        {/* Dashboard tabs */}
        <div className="mt-9 overflow-x-auto border-b border-gray-200">
          <div className="flex min-w-max gap-7">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 pb-3 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "border-[#176b45] text-[#176b45]"
                    : "border-transparent text-gray-400 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Overview */}
        {activeTab === "Overview" && (
          <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-3">
            <div className="space-y-8 xl:col-span-2">
              <section>
                <SectionTitle
                  title="Your recent posts"
                  description="A quick overview of your events and donation requests."
                />

                <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                  {posts.slice(0, 2).map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onShare={handleSharePost}
                    />
                  ))}
                </div>
              </section>

              <section>
                <SectionTitle
                  title="Recent donations"
                  description="Latest successful contributions to your posts."
                />

                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                  {donations.slice(0, 2).map((donation) => (
                    <div
                      key={donation.id}
                      className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#153b29]">
                          {donation.donor}
                        </p>

                        <p className="mt-1 truncate text-xs text-gray-400">
                          {donation.post}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-bold text-[#176b45]">
                          {money(donation.amount)}
                        </p>
                        <StatusBadge status={donation.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <section className="rounded-2xl bg-[#153b29] p-6 text-white">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <FiCreditCard size={21} />
                </div>

                <p className="mt-5 text-sm text-white/60">
                  Available balance
                </p>

                <h2 className="mt-1 text-3xl font-extrabold">৳32,000</h2>

                <p className="mt-2 text-xs text-white/60">
                  Available balance from successful donations.
                </p>

                <Link
                  href="/user/id/withdraw"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold !text-[#153b29] transition hover:bg-[#8fc39c] hover:!text-[#153b29]"
                >
                  Request withdrawal <FiArrowUpRight />
                </Link>
              </section>

              <section>
                <SectionTitle
                  title="Recent interest"
                  description="People interested in your activities."
                />

                <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4">
                  {interestedPeople.slice(0, 3).map((person) => (
                    <div key={person.id} className="flex items-center gap-3">
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#153b29]">
                          {person.name}
                        </p>

                        <p className="break-words text-xs text-gray-500">
                          {person.post}
                        </p>
                      </div>

                      <FiHeart className="shrink-0 text-[#c9434b]" />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* My Posts */}
        {activeTab === "My Posts" && (
          <section className="mt-8">
            <SectionTitle
              title="All your posts"
              description="Search and filter your events and donation requests."
            />

            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              <SearchInput
                value={postSearch}
                onChange={setPostSearch}
                placeholder="Search your posts..."
              />

              <FilterSelect
                value={postCategory}
                onChange={setPostCategory}
                options={["All", "Event", "Donation Request"]}
              />

              <FilterSelect
                value={postStatus}
                onChange={setPostStatus}
                options={["All", "Approved", "Pending", "Rejected"]}
              />
            </div>

            {filteredPosts.length ? (
              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onShare={handleSharePost}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
                No posts match your search or filters.
              </div>
            )}
          </section>
        )}

        {/* Interested People */}
        {activeTab === "Interested People" && (
          <section className="mt-8">
            <SectionTitle
              title="Interested people"
              description="See who is interested in your events and donation requests."
            />

            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              <SearchInput
                value={interestedSearch}
                onChange={setInterestedSearch}
                placeholder="Search people or posts..."
              />

              <FilterSelect
                value={interestedPost}
                onChange={setInterestedPost}
                options={[
                  { label: "All posts", value: "All" },
                  ...posts.map((post) => ({
                    label: post.title,
                    value: String(post.id),
                  })),
                ]}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
              {filteredInterested.length ? (
                filteredInterested.map((person) => (
                  <div
                    key={person.id}
                    className="flex flex-col gap-4 border-b border-gray-100 p-5 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                      />

                      <div className="min-w-0">
                        <p className="font-semibold text-[#153b29]">
                          {person.name}
                        </p>

                        <p className="text-xs text-gray-400">
                          {person.username} · {person.date}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0 rounded-xl bg-[#f8faf7] p-3 sm:max-w-[55%] sm:flex-1">
                      <p className="mb-1 text-xs font-medium text-gray-400">
                        Interested in
                      </p>

                      <p className="break-words text-sm font-semibold leading-relaxed text-[#153b29]">
                        {person.post}
                      </p>
                    </div>

                    <Link
                      href="/user/id"
                      className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#176b45] hover:underline"
                    >
                      View profile <FiArrowUpRight />
                    </Link>
                  </div>
                ))
              ) : (
                <p className="p-10 text-center text-sm text-gray-500">
                  No interested people found.
                </p>
              )}
            </div>
          </section>
        )}

        {/* Donations */}
        {activeTab === "Donations" && (
          <section className="mt-8">
            <SectionTitle
              title="Donation records"
              description="Search successful contributions made to your donation requests."
            />

            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <p className="text-sm text-gray-500">Listed donations</p>

                <p className="mt-2 text-2xl font-extrabold text-[#153b29]">
                  {money(totalDonations)}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-5">
                <p className="text-sm text-gray-500">
                  Successful transactions
                </p>

                <p className="mt-2 text-2xl font-extrabold text-[#153b29]">
                  {donations.length}
                </p>
              </div>
            </div>

            <div className="mb-5">
              <SearchInput
                value={donationSearch}
                onChange={setDonationSearch}
                placeholder="Search donor, post or transaction ID..."
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Donor</th>
                    <th className="px-5 py-4">Donation request</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDonations.map((donation) => (
                    <tr key={donation.id} className="border-t border-gray-100">
                      <td className="px-5 py-4 font-semibold text-[#153b29]">
                        {donation.donor}

                        <p className="mt-1 text-xs font-normal text-gray-400">
                          {donation.id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {donation.post}
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {donation.date}
                      </td>

                      <td className="px-5 py-4 font-bold text-[#176b45]">
                        {money(donation.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={donation.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!filteredDonations.length && (
                <p className="p-8 text-center text-sm text-gray-500">
                  No matching donation records.
                </p>
              )}
            </div>
          </section>
        )}

        {/* Withdrawals */}
        {activeTab === "Withdrawals" && (
          <section className="mt-8">
            <SectionTitle
              title="Withdrawal requests"
              description="Track the status of your withdrawal requests."
            />

            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-500">Available balance</p>

                <p className="mt-1 text-2xl font-extrabold text-[#153b29]">
                  ৳32,000
                </p>
              </div>

              <Link
                href="/user/id/withdraw"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#125637]"
              >
                <FiPlus /> New withdrawal
              </Link>
            </div>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <SearchInput
                value={withdrawalSearch}
                onChange={setWithdrawalSearch}
                placeholder="Search request ID or payment method..."
              />

              <FilterSelect
                value={withdrawalStatus}
                onChange={setWithdrawalStatus}
                options={[
                  "All",
                  "Pending",
                  "Approved",
                  "Processing",
                  "Completed",
                  "Rejected",
                ]}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
              {filteredWithdrawals.length ? (
                filteredWithdrawals.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-col gap-4 border-b border-gray-100 p-5 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-[#153b29]">
                        {request.id}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {request.date}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        {request.method} · {request.account}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <p className="text-lg font-bold text-[#176b45]">
                        {money(request.amount)}
                      </p>

                      <StatusBadge status={request.status} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center">
                  <p className="font-semibold text-[#153b29]">
                    No withdrawal requests found
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Try another search or filter.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
