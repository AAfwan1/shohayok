
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FiMapPin,
  FiArrowUpRight,
  FiUser,
} from "react-icons/fi";
import { campaigns } from "@/data/mockData";

export default function ExplorePage() {
  const donationRequests = campaigns.filter((item) =>
    ["donation", "donation request"].includes(
      String(item.type || "").trim().toLowerCase()
    )
  );

  return (
    <div className="container-shell py-10">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {donationRequests.map((item) => {
          const authorName =
            item.author?.name ||
            item.authorName ||
            item.userName ||
            "Community Member";

          const authorId =
            item.author?.id ||
            item.userId ||
            item.authorId;

          const authorImage =
            item.author?.image ||
            item.authorImage ||
            item.userImage;

          const raised = Math.max(0, Number(item.raised) || 0);
          const goal = Math.max(0, Number(item.goal) || 0);
          const remaining = Math.max(0, goal - raised);

          const progress =
            goal > 0 ? Math.min(100, (raised / goal) * 100) : 0;

          return (
            <article
              key={item.id}
              className="card flex h-full flex-col overflow-hidden"
            >
              {/* IMAGE */}
              <div className="relative h-[205px]">
                {item.image && (
                  <Image
                    src={item.image}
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
                {item.category && (
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#c9434b]">
                    {item.category}
                  </p>
                )}

                {/* TITLE */}
                <h2 className="mt-2 text-lg font-extrabold text-[#153b29]">
                  {item.title}
                </h2>

                {/* DESCRIPTION */}
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#748078]">
                  {item.description}
                </p>

                {/* LOCATION */}
                {item.location && (
                  <p className="mt-3 flex items-center gap-1 text-[11px] text-[#748078]">
                    <FiMapPin />
                    {item.location}
                  </p>
                )}

                {/* DONATION AMOUNT AND PROGRESS */}
                <div className="mt-4 rounded-xl border border-[#e5ece5] bg-[#f8faf7] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#748078]">
                        Collected
                      </p>
                      <p className="mt-1 text-xl font-black text-[#176b45]">
                        ৳{raised.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#748078]">
                        Still Needed
                      </p>
                      <p className="mt-1 text-xl font-black text-[#153b29]">
                        ৳{remaining.toLocaleString("en-BD")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#e5ebe5]">
                    <div
                      className="h-full rounded-full bg-[#176b45] transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] font-bold text-[#748078]">
                    <span>{Math.round(progress)}% funded</span>
                    <span>
                      Goal: ৳{goal.toLocaleString("en-BD")}
                    </span>
                  </div>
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
                    href={`/post/${item.id}`}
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
      {donationRequests.length === 0 && (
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
