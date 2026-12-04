
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  FiSearch,
  FiCalendar,
  FiMapPin,
  FiUser,
  FiArrowUpRight,
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiClock,
  FiTag,
  FiX,
  FiRefreshCw,
} from "react-icons/fi";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const PAGE_LIMIT = 10;

const filters = [
  { label: "Everything", value: "" },
  { label: "Donation requests", value: "donation_request" },
  { label: "Events", value: "event" },
];

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function getPostLocation(post) {
  if (post.type === "event") {
    return (
      post.eventDetails?.location ||
      post.eventDetails?.address ||
      ""
    );
  }

  return post.donationDetails?.location || "";
}

function getPostCategory(post) {
  if (post.type === "event") {
    return post.eventDetails?.category || "";
  }

  return post.donationDetails?.category || "";
}

function getPostDate(post) {
  if (post.type === "event") {
    return post.eventDetails?.startAt || post.createdAt;
  }

  return post.donationDetails?.neededBy || post.createdAt;
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") || "";
  const activeType = searchParams.get("type") || "";
  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page"), 10) || 1
  );

  const [searchInput, setSearchInput] = useState(query);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    pages: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const updateSearchUrl = useCallback(
    (nextQuery, nextType = "", nextPage = 1) => {
      const params = new URLSearchParams();

      if (nextQuery.trim()) {
        params.set("q", nextQuery.trim());
      }

      if (nextType) {
        params.set("type", nextType);
      }

      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      router.push(`/search?${params.toString()}`);
    },
    [router]
  );

  const fetchResults = useCallback(
    async (signal) => {
      if (!query.trim()) {
        setPosts([]);
        setPagination({
          page: 1,
          limit: PAGE_LIMIT,
          total: 0,
          pages: 0,
        });
        setLoading(false);
        setError("");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          q: query.trim(),
          page: String(currentPage),
          limit: String(PAGE_LIMIT),
        });

        if (activeType) {
          params.set("type", activeType);
        }

        const response = await fetch(
          `${API_URL}/api/posts/search?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal,
          }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load search results."
          );
        }

        const resultData = result.data || {};

        setPosts(
          Array.isArray(resultData.posts) ? resultData.posts : []
        );

        setPagination(
          resultData.pagination || {
            page: currentPage,
            limit: PAGE_LIMIT,
            total: 0,
            pages: 0,
          }
        );
      } catch (err) {
        if (err.name === "AbortError") return;

        setPosts([]);
        setError(
          err.message || "Something went wrong. Please try again."
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [query, activeType, currentPage]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchResults(controller.signal);

    return () => controller.abort();
  }, [fetchResults]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const value = searchInput.trim();

    if (!value) return;

    updateSearchUrl(value, activeType, 1);
  };

  const handleFilter = (type) => {
    updateSearchUrl(query, type, 1);
  };

  const getPostUrl = (post) =>
  post.type === "donation_request"
    ? `/explore/${post._id}`
    : `/events/${post._id}`;

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.pages) return;

    updateSearchUrl(query, activeType, page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <main className="min-h-screen bg-[#f7f9f6] pb-24">

      {/* RESULTS */}
      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
        {!query.trim() ? (
          <div className="mx-auto max-w-xl py-20 text-center">
            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#eaf4ed] text-[#176b45]">
              <FiSearch size={27} />
            </div>

            <h2 className="text-xl font-bold text-[#153b29]">
              What are you looking for?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#849087]">
              Search for donation requests, events, categories, locations,
              or people.
            </p>
          </div>
        ) : (
          <>
            {/* RESULT HEADER */}
            <div className="flex flex-col justify-between gap-5 border-b border-[#e5ebe4] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#819087]">
                  Search results
                </p>

                <h2 className="mt-2 break-words text-2xl font-black tracking-tight text-[#153b29] sm:text-3xl">
                  {query}
                </h2>

                {!loading && !error && (
                  <p className="mt-2 text-sm text-[#89958c]">
                    {pagination.total}{" "}
                    {pagination.total === 1 ? "result" : "results"} found
                  </p>
                )}
              </div>

              {/* FILTERS */}
              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => {
                  const active = activeType === filter.value;

                  return (
                    <button
                      key={filter.value || "all"}
                      type="button"
                      onClick={() => handleFilter(filter.value)}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                        active
                          ? "border-[#176b45] bg-[#176b45] !text-white shadow-md shadow-[#176b45]/10"
                          : "border-[#e2e9e1] bg-white text-[#647168] hover:border-[#176b45] hover:text-[#176b45]"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LOADING */}
            {loading && (
              <div className="grid gap-5 py-8">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse overflow-hidden rounded-2xl border border-[#e7ece6] bg-white"
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="h-52 bg-[#edf1ec] sm:h-auto sm:w-64" />
                      <div className="flex-1 space-y-4 p-6">
                        <div className="h-4 w-28 rounded bg-[#edf1ec]" />
                        <div className="h-6 w-3/4 rounded bg-[#edf1ec]" />
                        <div className="h-4 w-full rounded bg-[#edf1ec]" />
                        <div className="h-4 w-2/3 rounded bg-[#edf1ec]" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="py-20 text-center">
                <h3 className="text-lg font-bold text-[#153b29]">
                  Something went wrong
                </h3>

                <p className="mt-2 text-sm text-[#89958c]">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-bold !text-white transition hover:bg-[#125638]"
                >
                  <FiRefreshCw size={15} />
                  Try again
                </button>
              </div>
            )}

            {/* EMPTY RESULTS */}
            {!loading && !error && posts.length === 0 && (
              <div className="py-20 text-center">
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#edf2ec] text-[#829087]">
                  <FiSearch size={26} />
                </div>

                <h3 className="text-xl font-bold text-[#153b29]">
                  No results found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#89958c]">
                  We couldn't find anything matching "{query}". Try
                  another keyword or remove the selected filter.
                </p>

                {activeType && (
                  <button
                    type="button"
                    onClick={() => handleFilter("")}
                    className="mt-5 rounded-xl border border-[#dce7dd] bg-white px-5 py-3 text-sm font-bold text-[#176b45] transition hover:bg-[#edf5ef]"
                  >
                    Search all categories
                  </button>
                )}
              </div>
            )}

            {/* POST RESULTS */}
            {!loading && !error && posts.length > 0 && (
              <div className="mt-7 space-y-5">
                {posts.map((post) => {
                  const isEvent = post.type === "event";
                  const location = getPostLocation(post);
                  const category = getPostCategory(post);
                  const date = getPostDate(post);
                  const author = post.author || {};
                  const postId = post._id;

                  return (
                    <article
                      key={postId}
                      className="group overflow-hidden rounded-2xl border border-[#e5ebe4] bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#c9ddce] hover:shadow-[0_15px_45px_rgba(21,59,41,0.07)]"
                    >
                      <div className="flex flex-col sm:flex-row">
                        {/* IMAGE */}
                        <Link
                          href={getPostUrl(post)}
                          className="relative block h-56 shrink-0 overflow-hidden bg-[#edf2ec] sm:h-auto sm:min-h-[245px] sm:w-[270px]"
                        >
                          {post.coverImage ? (
                            <img
                              src={post.coverImage}
                              alt={post.title || "Post image"}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full min-h-[210px] items-center justify-center bg-gradient-to-br from-[#eaf3eb] to-[#dce9de]">
                              <FiHeart
                                size={42}
                                className="text-[#8bad94]"
                              />
                            </div>
                          )}

                          <span
                            className={`absolute left-4 top-4 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-wider shadow-sm ${
                              isEvent
                                ? "bg-[#e9efff] text-[#405fba]"
                                : "bg-[#e6f5eb] text-[#176b45]"
                            }`}
                          >
                            {isEvent ? "Community event" : "Donation request"}
                          </span>
                        </Link>

                        {/* CONTENT */}
                        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#89958c]">
                            <span className="inline-flex items-center gap-1.5">
                              <FiClock size={13} />
                              {formatDate(post.createdAt)}
                            </span>

                            {category && (
                              <span className="inline-flex items-center gap-1.5">
                                <FiTag size={13} />
                                {category}
                              </span>
                            )}
                          </div>

                          <Link href={getPostUrl(post)}>
                            <h3 className="mt-3 line-clamp-2 text-xl font-extrabold leading-snug text-[#153b29] transition group-hover:text-[#176b45] sm:text-2xl">
                              {post.title}
                            </h3>
                          </Link>

                          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#718076]">
                            {post.description}
                          </p>

                          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-[#7e8b81]">
                            {location && (
                              <span className="inline-flex items-center gap-1.5">
                                <FiMapPin
                                  size={14}
                                  className="shrink-0 text-[#176b45]"
                                />
                                <span className="line-clamp-1">
                                  {location}
                                </span>
                              </span>
                            )}

                            {date && (
                              <span className="inline-flex items-center gap-1.5">
                                <FiCalendar
                                  size={14}
                                  className="shrink-0 text-[#176b45]"
                                />
                                {formatDate(date)}
                              </span>
                            )}
                          </div>

                          {/* FOOTER */}
                          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-[#edf1ec] pt-5">
                            <Link
                              href={
                                author.username
                                  ? `/user/${author._id || author.id}`
                                  : `/user/${author._id || author.id}`
                              }
                              className="flex min-w-0 items-center gap-2.5"
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eaf3eb] text-[#176b45]">
                                {author.profileImage ? (
                                  <img
                                    src={author.profileImage}
                                    alt=""
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <FiUser size={16} />
                                )}
                              </span>

                              <span className="min-w-0">
                                <span className="block max-w-[170px] truncate text-xs font-bold text-[#34443a]">
                                  {author.fullName || "Shohayok member"}
                                </span>

                                {author.username && (
                                  <span className="block max-w-[170px] truncate text-[11px] text-[#9aa59c]">
                                    @{author.username}
                                  </span>
                                )}
                              </span>
                            </Link>

                            <Link
                              href={getPostUrl(post)}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-4 py-3 text-xs font-bold !text-white transition hover:bg-[#125638]"
                            >
                              {isEvent ? "View event" : "View request"}
                              <FiArrowUpRight size={15} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* PAGINATION */}
            {!loading && !error && pagination.pages > 1 && (
              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5ebe4] pt-6">
                <p className="text-xs text-[#89958c] sm:text-sm">
                  Page {pagination.page} of {pagination.pages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-[#e1e9e0] bg-white text-[#526258] transition hover:border-[#176b45] hover:text-[#176b45] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <FiChevronLeft size={18} />
                  </button>

                  {Array.from(
                    { length: pagination.pages },
                    (_, index) => index + 1
                  )
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === pagination.pages ||
                        Math.abs(page - currentPage) <= 1
                    )
                    .map((page, index, visiblePages) => {
                      const previousPage = visiblePages[index - 1];
                      const showDots =
                        previousPage && page - previousPage > 1;

                      return (
                        <span
                          key={page}
                          className="flex items-center gap-2"
                        >
                          {showDots && (
                            <span className="px-1 text-[#a0aaa2]">
                              ...
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handlePageChange(page)}
                            className={`grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-bold transition ${
                              currentPage === page
                                ? "bg-[#176b45] !text-white"
                                : "border border-[#e1e9e0] bg-white text-[#526258] hover:border-[#176b45] hover:text-[#176b45]"
                            }`}
                          >
                            {page}
                          </button>
                        </span>
                      );
                    })}

                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= pagination.pages}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-[#e1e9e0] bg-white text-[#526258] transition hover:border-[#176b45] hover:text-[#176b45] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <FiChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f9f6]">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#dce9df] border-t-[#176b45]" />
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
