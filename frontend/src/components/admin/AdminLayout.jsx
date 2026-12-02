
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  FiGrid,
  FiUsers,
  FiFileText,
  FiDollarSign,
  FiCreditCard,
} from "react-icons/fi";

const navigation = [
  { label: "Users", href: "/admin/users", icon: FiUsers },
  { label: "Posts & Events", href: "/admin/posts", icon: FiFileText },
  { label: "Donations", href: "/admin/donations", icon: FiDollarSign },
  { label: "Withdrawals", href: "/admin/withdrawals", icon: FiCreditCard },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState(false);

  const currentPage =
    navigation.find((item) => item.href === pathname)?.label || "Admin";

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-gray-800">
      {/* Mobile Overlay */}
      {mobileMenu && (
        <button
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#10251c] text-white transition-transform duration-300 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#238653] text-xl">
            ♡
          </div>

          <div>
            <h2 className="text-lg font-bold">Shohayok</h2>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-green-300">
              ADMIN PANEL
            </p>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
            className="ml-auto text-white/70 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-white/40">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenu(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    active
                      ? "bg-[#238653] font-semibold text-white shadow-lg"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex w-5 items-center justify-center">
                    <Icon size={18} />
                  </span>

                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile */}
        <div className="mt-auto border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9eee0] font-bold text-[#176b45]">
              SA
            </div>

            <div>
              <p className="text-sm font-semibold">Shohayok Admin</p>
              <p className="text-xs text-white/40">Administrator</p>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] text-white/30">
            Shohayok · Admin Panel
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:pl-[260px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e8eee9] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
              className="rounded-xl border border-gray-200 p-2 text-gray-600 lg:hidden"
            >
              ☰
            </button>

            <div>
              <p className="truncate text-sm font-bold text-[#153b29]">
                {currentPage}
              </p>

              <p className="hidden text-xs text-gray-400 sm:block">
                Shohayok / Admin / {currentPage}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e1f0e5] text-xs font-bold text-[#176b45]">
              SA
            </div>

            <div>
              <p className="text-xs font-bold text-gray-800">
                Shohayok Admin
              </p>
              <p className="text-[10px] text-gray-400">Administrator</p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto min-h-[calc(100vh-132px)] max-w-[1600px] p-4 sm:p-7 lg:p-9">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#e8eee9] px-5 py-5 text-center text-xs text-gray-400">
          © 2026 Shohayok. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
