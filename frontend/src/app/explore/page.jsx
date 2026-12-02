
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FiMapPin,
  FiArrowUpRight,
  FiUser,
  FiTarget,
} from "react-icons/fi";
import useDonationRequests from "@/hook/useDonationRequests";

export default function ExplorePage() {
  const {
    requests,
    loading,
    error,
    refreshRequests,
  } = useDonationRequests();

  return (
    <div className="container-shell py-10">
      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={refreshRequests}
            className="text-xs font-bold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="card h-[480px] animate-pulse overflow-hidden"
              >
                <div className="h-[205px] bg-[#eaf0e9]" />
                <div className="space-y-4 p-5">
                  <div className="h-3 w-1/3 rounded bg-[#eaf0e9]" />
                  <div className="h-5 w-3/4 rounded bg-[#eaf0e9]" />
                  <div className="h-3 rounded bg-[#eaf0e9]" />
                  <div className="h-3 w-2/3 rounded bg-[#eaf0e9]" />
                  <div className="mt-8 h-20 rounded-xl bg-[#eaf0e9]" />
                </div>
              </div>
            ))
          : requests.map((item) => {
              const author = item.author || {};
              const authorName =
                author.fullName ||
                author.username ||
                "Community Member";

              const authorId = author._id;
              const authorImage = author.profileImage;

              const donation = item.donationDetails || {};
              const goal = Number(donation.goalAmount) || 0;
              const image = item.coverImage || item.images?.[0];

              return (
                <article
                  key={item._id}
                  className="card flex h-full flex-col overflow-hidden"
                >
                  {/* IMAGE */}
                  <div className="relative h-[205px] bg-[#edf3ed]">
                    {image && (
                      <Image
                        src={image}
                        alt={item.title || "Donation request"}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-black text-[#176b45]">
                      Donation Request
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    {/* CATEGORY */}
                    {donation.category && (
                      <p className="text-[10px] font-black uppercase tracking-widest text-[#c9434b]">
                        {donation.category}
                      </p>
                    )}

                    {/* TITLE */}
                    <h2 className="mt-2 text-lg font-extrabold text-[#153b29]">
                      {item.title}
                    </h2>

                    {/* DESCRIPTION */}
                    {item.description && (
                      <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#748078]">
                        {item.description}
                      </p>
                    )}

                    {/* LOCATION */}
                    {donation.location && (
                      <p className="mt-3 flex items-center gap-2 text-[11px] text-[#748078]">
                        <FiMapPin className="shrink-0 text-[#176b45]" />
                        {donation.location}
                      </p>
                    )}

                    {/* GOAL */}
                    <div className="mt-4 rounded-xl border border-[#e5ece5] bg-[#f8faf7] p-4">
                      <div className="flex items-center gap-2 text-[#176b45]">
                        <FiTarget size={17} />
                        <p className="text-[10px] font-bold uppercase tracking-wider">
                          Fundraising Goal
                        </p>
                      </div>

                      <p className="mt-2 text-2xl font-black text-[#153b29]">
                        ৳{goal.toLocaleString("en-BD")}
                      </p>

                      <p className="mt-1 text-[10px] text-[#748078]">
                        Donation collection details will be available
                        when donations are enabled.
                      </p>
                    </div>

                    {/* AUTHOR AND DETAILS */}
                    <div className="mt-auto border-t border-[#edf0ec] pt-4">
                      {authorId ? (
                        <Link
                          href={`/user/${authorId}`}
                          className="flex w-fit items-center gap-2 transition hover:opacity-75"
                        >
                          {authorImage ? (
                            <Image
                              src={authorImage}
                              alt={authorName}
                              width={34}
                              height={34}
                              unoptimized
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf3ec] text-[#176b45]">
                              <FiUser size={15} />
                            </span>
                          )}

                          <span>
                            <span className="block text-[10px] text-[#879188]">
                              Posted by
                            </span>
                            <span className="block text-xs font-bold text-[#153b29]">
                              {authorName}
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf3ec] text-[#176b45]">
                            <FiUser size={15} />
                          </span>

                          <span>
                            <span className="block text-[10px] text-[#879188]">
                              Posted by
                            </span>
                            <span className="block text-xs font-bold text-[#153b29]">
                              {authorName}
                            </span>
                          </span>
                        </div>
                      )}

                      {/* VIEW DETAILS */}
                      <Link
                        href={`/explore/${item._id}`}
                        className="mt-4 flex items-center justify-between rounded-xl bg-[#176b45] px-4 py-3 text-xs font-extrabold !text-white transition hover:bg-[#125638] hover:!text-white"
                      >
                        <span className="!text-white">
                          View Details
                        </span>
                        <FiArrowUpRight
                          className="!text-white"
                          size={16}
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
      </div>

      {/* EMPTY STATE */}
      {!loading && !error && requests.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d8e2d8] bg-white py-16 text-center">
          <p className="font-extrabold text-[#153b29]">
            No donation requests yet
          </p>
          <p className="mt-2 text-sm text-[#748078]">
            Check back later for new requests.
          </p>
        </div>
      )}
    </div>
  );
}
