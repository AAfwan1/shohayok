import Link from "next/link";
import {
  FiArrowUpRight,
  FiPlus,
  FiFileText,
  FiHeart,
  FiUsers,
} from "react-icons/fi";

const items = [
  {
    title: "My Posts",
    description: "Manage your events and donation requests.",
    href: "#my-posts",
    icon: FiFileText,
  },
  {
    title: "Interested People",
    description: "Interest information will be available when connected.",
    href: "#interested",
    icon: FiUsers,
  },
  {
    title: "Donations",
    description: "Donation records will appear when payment integration is available.",
    href: "#donations",
    icon: FiHeart,
  },
];

export default function OverviewTab({ onNavigate }) {
  return (
    <section className="mt-8">
      <div className="mb-7">
        <h2 className="text-xl font-bold text-[#153b29]">
          Your dashboard overview
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Quick access to your posts and account activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map(({ title, description, href, icon: Icon }) => (
          <button
            key={title}
            type="button"
            onClick={() => onNavigate(title)}
            className="rounded-2xl border border-gray-100 bg-white p-6 text-left transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf5ef] text-[#176b45]">
              <Icon size={20} />
            </div>

            <h3 className="mt-5 font-bold text-[#153b29]">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              {description}
            </p>

            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45]">
              Open section <FiArrowUpRight />
            </span>
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#153b29] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold">Have something to contribute?</h3>
          <p className="mt-1 text-sm text-white/70">
            Create an event or donation request for your community.
          </p>
        </div>

        <Link
          href="/create-post"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold !text-[#153b29] transition hover:bg-[#edf5ef]"
        >
          <FiPlus /> Create post
        </Link>
      </div>
    </section>
  );
}