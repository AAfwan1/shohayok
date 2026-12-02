
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { logoutAccount } from "@/redux/features/auth/authSlice";

import {
  FiSearch,
  FiPlus,
  FiUser,
  FiLogOut,
  FiLogIn,
  FiX,
  FiArrowUpRight,
  FiHeart,
  FiCompass,
  FiCalendar,
  FiHome,
  FiChevronDown,
  FiDollarSign,
  FiMail,
} from "react-icons/fi";

const links = [
  { label: "Home", href: "/", icon: FiHome },
  { label: "Donation Request", href: "/explore", icon: FiCompass },
  { label: "Events", href: "/events", icon: FiCalendar },
  { label: "Our Work", href: "/#our-work", icon: FiHeart },
  { label: "Contact", href: "/#contact", icon: FiMail },
];

const greenButton =
  "bg-[#176b45] !text-white hover:bg-[#125638] hover:!text-white";

const whiteText = "!text-white";

function SiteHeaderContent() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();

  const { isAuthenticated, profile } = useSelector(
    (state) => state.user
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const userId = profile?._id || profile?.id;

  const dashboardHref =
    isAuthenticated && userId
      ? `/user/${userId}/dashboard`
      : "/login";

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMenus = () => {
    setProfileOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const query = search.trim();
    if (!query) return;

    router.push(`/explore?search=${encodeURIComponent(query)}`);
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await dispatch(logoutAccount()).unwrap();
      closeMenus();
      router.replace("/");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const mobileLinks = isAuthenticated
    ? [
        { label: "Home", href: "/", icon: FiHome },
        { label: "Donate", href: "/explore", icon: FiHeart },
        { label: "Events", href: "/events", icon: FiCalendar },
        { label: "Profile", href: dashboardHref, icon: FiUser },
        {
          label: "Withdraw",
          href: userId ? `/user/${userId}/withdraw` : "/login",
          icon: FiDollarSign,
        },
      ]
    : [
        { label: "Home", href: "/", icon: FiHome },
        { label: "Donate", href: "/explore", icon: FiHeart },
        { label: "Events", href: "/events", icon: FiCalendar },
        { label: "Login", href: "/login", icon: FiLogIn },
        { label: "Sign up", href: "/register", icon: FiPlus },
      ];

  return (
    <>
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
        <div className="mx-auto max-w-7xl">
          <div className="relative rounded-2xl border border-[#e5ece5] bg-white/95 shadow-[0_8px_35px_rgba(21,59,41,0.06)] backdrop-blur-xl">
            <div className="flex min-h-[68px] items-center gap-3 px-4 sm:min-h-[76px] sm:px-6">
              {/* BRAND */}
              <Link
                href="/"
                onClick={closeMenus}
                className="flex shrink-0 items-center gap-2.5"
              >
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl ${greenButton} text-2xl font-black shadow-lg shadow-[#176b45]/15 sm:h-11 sm:w-11`}
                >
                  <span className={whiteText}>শ</span>
                </span>

                <span className="leading-tight">
                  <span className="block text-[21px] font-black tracking-[-0.06em] text-[#153b29]">
                    shohayok<span className="text-[#c9434b]">.</span>
                  </span>

                  <span className="hidden text-[9px] font-bold tracking-[0.18em] text-[#819087] sm:block">
                    TOGETHER, WE HELP
                  </span>
                </span>
              </Link>

              {/* DESKTOP NAVIGATION */}
              <nav className="ml-6 hidden items-center gap-1 lg:flex">
                {links.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2 rounded-full px-3 py-2.5 text-[13px] font-bold transition ${
                      isActive(href)
                        ? "bg-[#176b45] !text-white"
                        : "text-[#59675d] hover:bg-[#f3f7f2] hover:text-[#176b45]"
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </Link>
                ))}
              </nav>

              <div className="flex-1" />

              {/* SEARCH */}
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
                aria-expanded={searchOpen}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition ${
                  searchOpen
                    ? "border-[#176b45] bg-[#176b45] !text-white"
                    : "border-[#e8ede7] bg-[#f8faf7] text-[#536258] hover:border-[#176b45] hover:text-[#176b45]"
                }`}
              >
                {searchOpen ? (
                  <FiX size={18} className={whiteText} />
                ) : (
                  <FiSearch size={18} />
                )}
              </button>

              {/* DESKTOP AUTHENTICATED ACTIONS */}
              {isAuthenticated ? (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    href="/create-post"
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold shadow-sm transition hover:shadow-md ${greenButton}`}
                  >
                    <FiPlus size={16} />
                    Create Post
                    <FiArrowUpRight size={15} />
                  </Link>

                  {/* PROFILE DROPDOWN */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setProfileOpen(!profileOpen)}
                      aria-expanded={profileOpen}
                      aria-label="Open profile menu"
                      className="flex h-10 items-center gap-2 rounded-xl border border-[#e8ede7] bg-[#f8faf7] px-2.5 text-[#153b29] transition hover:border-[#176b45]"
                    >
                      <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-[#176b45]">
                        {profile?.profileImage ? (
                          <img
                            src={profile.profileImage}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FiUser className={whiteText} size={15} />
                        )}
                      </span>

                      <FiChevronDown size={14} />
                    </button>

                    {profileOpen && (
                      <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-[#e7ede7] bg-white p-2 shadow-xl shadow-[#153b29]/10">
                        <Link
                          href={dashboardHref}
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-[#34443a] transition hover:bg-[#f2f7f2] hover:text-[#176b45]"
                        >
                          <FiUser size={17} />
                          Profile
                        </Link>

                        <div className="my-1 border-t border-[#edf1ec]" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={loggingOut}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-[#c9434b] transition hover:bg-[#fff2f1] disabled:opacity-50"
                        >
                          <FiLogOut size={17} />
                          {loggingOut ? "Logging out..." : "Log out"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#dce8df] px-4 py-2.5 text-[13px] font-bold text-[#176b45] transition hover:bg-[#f3f8f4]"
                  >
                    <FiLogIn size={16} />
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold transition ${greenButton}`}
                  >
                    Sign up
                    <FiArrowUpRight size={15} />
                  </Link>
                </div>
              )}
            </div>

            {/* SEARCH PANEL */}
            {searchOpen && (
              <div className="border-t border-[#edf1ec] p-4 sm:px-6">
                <form onSubmit={handleSearch} className="relative">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#819087]" />

                  <input
                    type="search"
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Find events, donation requests..."
                    className="w-full rounded-xl border border-[#e5ece5] bg-[#f8faf7] py-3.5 pl-11 pr-24 text-sm !text-[#153b29] outline-none transition placeholder:text-[#9aa79d] focus:border-[#176b45] focus:ring-4 focus:ring-[#176b45]/10"
                  />

                  <button
                    type="submit"
                    className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-4 py-2 text-xs font-bold transition ${greenButton}`}
                  >
                    Search
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#e5ece5] bg-white/95 px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(21,59,41,0.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {mobileLinks.map(({ label, href, icon: Icon }) => {
            const active =
              label === "Home"
                ? pathname === "/"
                : label === "Donate"
                  ? pathname === "/explore" ||
                    pathname.startsWith("/explore/")
                  : label === "Events"
                    ? pathname === "/events" ||
                      pathname.startsWith("/events/")
                    : label === "Profile"
                      ? pathname.startsWith("/user/") &&
                        !pathname.includes("/withdraw")
                      : label === "Withdraw"
                        ? pathname.includes("/withdraw")
                        : label === "Login"
                          ? pathname === "/login"
                          : pathname === "/register";

            return (
              <Link
                key={label}
                href={href}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition ${
                  active
                    ? "text-[#176b45]"
                    : "text-[#89958c] hover:text-[#176b45]"
                }`}
              >
                <span
                  className={`grid h-8 w-10 place-items-center rounded-xl transition ${
                    active ? "bg-[#eaf4ed]" : ""
                  }`}
                >
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.5 : 2}
                  />
                </span>

                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export default function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <SiteHeaderContent />
    </Suspense>
  );
}
