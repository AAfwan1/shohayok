
"use client";

import {
  FiFileText,
  FiUsers,
  FiHeart,
  FiDollarSign,
} from "react-icons/fi";

const tabs = [
  { label: "My Posts", icon: FiFileText },
  { label: "Interested People", icon: FiUsers },
  { label: "Donations", icon: FiHeart },
  { label: "Withdrawals", icon: FiDollarSign },
];

export default function DashboardTabs({ activeTab, setActiveTab }) {
  return (
    <nav
      aria-label="Dashboard navigation"
      className="rounded-2xl border border-[#e1ebe3] bg-white p-2 shadow-sm"
    >
      <div className="grid grid-cols-2 gap-2 lg:flex lg:gap-1">
        {tabs.map(({ label, icon: Icon }) => {
          const active = activeTab === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveTab(label)}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[54px] min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs font-semibold transition-all duration-200 sm:text-sm lg:flex-1 lg:px-4 ${
                active
                  ? "bg-[#176b45] text-white shadow-sm"
                  : "bg-[#f8faf7] text-[#64756a] hover:bg-[#edf5ef] hover:text-[#176b45] lg:bg-transparent"
              }`}
            >
              <Icon
                size={17}
                className="shrink-0"
              />

              <span className="truncate">{label}</span>

              {active && (
                <span className="absolute bottom-1 left-1/2 hidden h-1 w-6 -translate-x-1/2 rounded-full bg-white/60 lg:block" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
