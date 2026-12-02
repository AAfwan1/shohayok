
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
      <div className="flex gap-2 overflow-x-auto scrollbar-none lg:gap-1">
        {tabs.map(({ label, icon: Icon }) => {
          const active = activeTab === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveTab(label)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all duration-200 sm:px-5 sm:text-sm lg:min-h-[50px] lg:flex-1 ${
                active
                  ? "bg-[#176b45] text-white shadow-sm"
                  : "bg-[#f8faf7] text-[#64756a] hover:bg-[#edf5ef] hover:text-[#176b45] lg:bg-transparent"
              }`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
