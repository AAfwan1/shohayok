import {
  FiCalendar,
  FiUsers,
  FiHeart,
  FiCreditCard,
  FiArrowUpRight,
} from "react-icons/fi";

const stats = [
  {
    label: "Total posts",
    note: "Open My Posts to view your posts",
    icon: FiCalendar,
  },
  {
    label: "Interested people",
    note: "Interest statistics not connected",
    icon: FiUsers,
  },
  {
    label: "Total donations",
    note: "Donation records not connected",
    icon: FiHeart,
  },
  {
    label: "Available balance",
    note: "Balance information not connected",
    icon: FiCreditCard,
  },
];

export default function DashboardStats() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, note, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl border border-gray-100 bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf5ef] text-[#176b45]">
              <Icon size={20} />
            </div>
            <FiArrowUpRight className="text-gray-300" size={19} />
          </div>

          <p className="mt-5 text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#153b29]">—</p>
          <p className="mt-1 text-xs text-gray-400">{note}</p>
        </div>
      ))}
    </div>
  );
}