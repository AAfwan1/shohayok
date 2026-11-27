
"use client";

import Link from "next/link";
import {
  FiGrid,
  FiFileText,
  FiUsers,
  FiHeart,
  FiCreditCard,
  FiSettings,
  FiLogOut,
  FiSearch,
  FiBell,
  FiMenu,
  FiX,
  FiArrowUpRight,
  FiClock,
  FiCheckCircle,
  FiMoreHorizontal,
} from "react-icons/fi";
import { useState } from "react";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: FiGrid },
  { label: "Posts", href: "/admin/posts", icon: FiFileText },
  { label: "Users", href: "/admin/users", icon: FiUsers },
  { label: "Donations", href: "/admin/donations", icon: FiHeart },
  { label: "Withdrawals", href: "/admin/withdrawals", icon: FiCreditCard },
];

const stats = [
  {
    label: "Total Users",
    value: "1,250",
    change: "+12%",
    icon: FiUsers,
    color: "bg-blue-50 text-blue-600",
  },
  {
    label: "Total Posts",
    value: "86",
    change: "+8%",
    icon: FiFileText,
    color: "bg-purple-50 text-purple-600",
  },
  {
    label: "Total Donations",
    value: "৳2,40,000",
    change: "+18%",
    icon: FiHeart,
    color: "bg-rose-50 text-rose-600",
  },
  {
    label: "Pending Reviews",
    value: "12",
    change: "Needs attention",
    icon: FiClock,
    color: "bg-amber-50 text-amber-600",
  },
];

const submissions = [
  {
    title: "Help a family with medical expenses",
    author: "Rahim Ahmed",
    type: "Donation Request",
    date: "Nov 26, 2026",
    status: "Pending",
  },
  {
    title: "Winter clothes distribution",
    author: "Nusrat Jahan",
    type: "Event",
    date: "Nov 25, 2026",
    status: "Pending",
  },
  {
    title: "Support a student's education",
    author: "Sakib Hasan",
    type: "Donation Request",
    date: "Nov 24, 2026",
    status: "Approved",
  },
];

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7f5] text-[#24352a]">
      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e6ebe6] bg-white px-5 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open sidebar"
          className="text-[#153b29]"
        >
          <FiMenu size={23} />
        </button>

        <Link href="/admin" className="text-lg font-black text-[#153b29]">
          shohayok<span className="text-[#c9434b]">.</span>
          <span className="ml-2 text-xs font-medium text-gray-400">
            Admin
          </span>
        </Link>

        <button aria-label="Notifications" className="text-gray-500">
          <FiBell size={20} />
        </button>
      </header>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#153b29] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <Link href="/admin" className="text-2xl font-black tracking-tight">
              shohayok<span className="text-[#ed777d]">.</span>
              <span className="ml-2 text-[10px] font-semibold uppercase tracking-widest text-white/50">
                Admin
              </span>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden"
            >
              <FiX size={21} />
            </button>
          </div>

          <div className="px-5 pt-8">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/40">
              Workspace
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/admin";

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-white !text-[#153b29]"
                        : "text-white/65 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}

                    {item.label === "Posts" && (
                      <span className="ml-auto rounded-full bg-[#c9434b] px-2 py-0.5 text-[10px] font-bold !text-white">
                        12
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto space-y-1 border-t border-white/10 p-5">
            <Link
              href="/admin/settings"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              <FiSettings size={19} />
              Settings
            </Link>

            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              <FiLogOut size={19} />
              Back to website
            </Link>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/10 p-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dcebdd] text-sm font-black text-[#153b29]">
                A
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold">Administrator</p>
                <p className="text-[11px] text-white/50">Admin account</p>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          {/* TOPBAR */}
          <header className="hidden h-20 items-center justify-between border-b border-[#e6ebe6] bg-white px-8 lg:flex">
            <div>
              <p className="text-xs font-medium text-gray-400">
                Shohayok / Dashboard
              </p>
              <h1 className="mt-1 text-xl font-extrabold text-[#153b29]">
                Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-5">
              <button
                aria-label="Search"
                className="text-gray-500 transition hover:text-[#176b45]"
              >
                <FiSearch size={20} />
              </button>

              <button
                aria-label="Notifications"
                className="relative text-gray-500 transition hover:text-[#176b45]"
              >
                <FiBell size={20} />
                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#c9434b]" />
              </button>

              <div className="h-8 w-px bg-gray-200" />

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-[#153b29]">
                    Administrator
                  </p>
                  <p className="text-[11px] text-gray-400">Super Admin</p>
                </div>

                <div className="grid h-10 w-10 place-items-center rounded-full bg-[#e8f2e9] font-bold text-[#176b45]">
                  A
                </div>
              </div>
            </div>
          </header>

          {/* DASHBOARD BODY */}
          <div className="mx-auto max-w-[1500px] p-5 sm:p-7 lg:p-8">
            {/* PAGE INTRO */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-[#153b29]">
                  Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Welcome back, Administrator.
                </p>
              </div>

              <span className="rounded-lg border border-[#e4ebe3] bg-white px-4 py-2 text-xs font-semibold text-gray-500">
                November 26, 2026
              </span>
            </div>

            {/* STAT CARDS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#e8ede7] bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">
                        {stat.label}
                      </span>

                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}
                      >
                        <Icon size={19} />
                      </span>
                    </div>

                    <p className="mt-5 text-2xl font-black tracking-tight text-[#153b29]">
                      {stat.value}
                    </p>

                    <p className="mt-2 text-[11px] font-semibold text-[#176b45]">
                      {stat.change}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* CONTENT GRID */}
            <div className="mt-7 grid gap-6 xl:grid-cols-[1fr_320px]">
              {/* RECENT SUBMISSIONS */}
              <section className="overflow-hidden rounded-2xl border border-[#e8ede7] bg-white">
                <div className="flex items-center justify-between border-b border-[#edf0ed] px-5 py-5 sm:px-6">
                  <div>
                    <h3 className="font-extrabold text-[#153b29]">
                      Recent submissions
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                      Latest community posts
                    </p>
                  </div>

                  <Link
                    href="/admin/posts"
                    className="flex items-center gap-1 text-xs font-bold text-[#176b45] hover:underline"
                  >
                    View all <FiArrowUpRight />
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead>
                      <tr className="bg-[#f9fbf9] text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        <th className="px-6 py-4">Post</th>
                        <th className="px-6 py-4">Author</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4"></th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf0ed]">
                      {submissions.map((post) => (
                        <tr key={post.title}>
                          <td className="px-6 py-4">
                            <p className="max-w-[220px] truncate text-sm font-bold text-[#34443a]">
                              {post.title}
                            </p>
                            <p className="mt-1 text-[11px] text-gray-400">
                              {post.date}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-sm text-gray-500">
                            {post.author}
                          </td>

                          <td className="px-6 py-4">
                            <span className="text-xs text-gray-500">
                              {post.type}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                post.status === "Approved"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {post.status === "Approved" ? (
                                <FiCheckCircle />
                              ) : (
                                <FiClock />
                              )}
                              {post.status}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              aria-label={`Options for ${post.title}`}
                              className="text-gray-400 hover:text-[#176b45]"
                            >
                              <FiMoreHorizontal size={19} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* QUICK ACTIONS */}
              <section className="rounded-2xl border border-[#e8ede7] bg-white p-5">
                <h3 className="font-extrabold text-[#153b29]">
                  Quick overview
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Admin shortcuts
                </p>

                <div className="mt-5 space-y-3">
                  <Link
                    href="/admin/posts"
                    className="flex items-center justify-between rounded-xl bg-[#f5f8f5] p-4 transition hover:bg-[#edf4ed]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-50 text-amber-600">
                        <FiFileText />
                      </span>
                      <span className="text-sm font-bold text-[#34443a]">
                        Review posts
                      </span>
                    </div>
                    <FiArrowUpRight className="text-gray-400" />
                  </Link>

                  <Link
                    href="/admin/users"
                    className="flex items-center justify-between rounded-xl bg-[#f5f8f5] p-4 transition hover:bg-[#edf4ed]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                        <FiUsers />
                      </span>
                      <span className="text-sm font-bold text-[#34443a]">
                        Manage users
                      </span>
                    </div>
                    <FiArrowUpRight className="text-gray-400" />
                  </Link>

                  <Link
                    href="/admin/withdrawals"
                    className="flex items-center justify-between rounded-xl bg-[#f5f8f5] p-4 transition hover:bg-[#edf4ed]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-rose-50 text-rose-600">
                        <FiCreditCard />
                      </span>
                      <span className="text-sm font-bold text-[#34443a]">
                        Withdrawals
                      </span>
                    </div>
                    <FiArrowUpRight className="text-gray-400" />
                  </Link>
                </div>

                <div className="mt-6 rounded-xl bg-[#edf4ed] p-4">
                  <p className="text-sm font-bold text-[#153b29]">
                    Pending reviews
                  </p>
                  <p className="mt-1 text-3xl font-black text-[#176b45]">
                    12
                  </p>
                  <p className="mt-1 text-xs text-[#758178]">
                    Posts waiting for approval
                  </p>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
