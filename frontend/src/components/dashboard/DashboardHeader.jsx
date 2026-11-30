
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiEdit2,
  FiCreditCard,
  FiShare2,
  FiCalendar,
  FiMapPin,
  FiCheck,
} from "react-icons/fi";

function formatJoinedDate(date) {
  if (!date) return "";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return `Joined ${parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })}`;
}

export default function DashboardHeader({ profile, userId }) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setMounted(true), []);

  const name = profile?.fullName || profile?.name || "User";
  const username = profile?.username;
  const bio = profile?.aboutYou || profile?.bio;
  const location = profile?.location || profile?.address;
  const avatar =
    profile?.profileImage || profile?.avatar || profile?.image;
  const cover = profile?.coverImage || profile?.cover;
  const joined = formatJoinedDate(profile?.createdAt || profile?.joined);

  const handleShare = async () => {
    if (!userId || !mounted) return;

    const url = `${window.location.origin}/user/${userId}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${name} | Shohayok`,
          text: `Check out ${name}'s profile on Shohayok.`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch (error) {
      if (error?.name === "AbortError") return;

      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e1ebe3] bg-white shadow-sm">
      {/* Cover photo */}
      <div className="relative h-36 overflow-hidden bg-[#176b45] sm:h-48">
        {mounted && cover && (
          <Image
            src={cover}
            alt={`${name}'s cover photo`}
            fill
            sizes="(max-width: 768px) 100vw, 1200px"
            unoptimized
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      <div className="px-5 pb-5 sm:px-7 sm:pb-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          {/* Profile */}
          <div className="flex min-w-0 flex-col sm:flex-row sm:items-end sm:gap-4">
            <div className="relative -mt-12 h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-[#edf5ef] shadow-sm sm:-mt-14 sm:h-28 sm:w-28">
              {mounted && avatar ? (
                <Image
                  src={avatar}
                  alt={name}
                  fill
                  sizes="112px"
                  unoptimized
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-[#176b45]">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 pt-2 sm:pb-1">
              <h1 className="truncate text-xl font-bold text-[#153b29] sm:text-2xl">
                {name}
              </h1>

              {username && (
                <p className="mt-0.5 text-sm text-gray-500">
                  @{username}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:pb-1">
            <Link
              href={`/user/${userId}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce8df] bg-white px-3 py-2.5 text-sm font-semibold text-[#176b45] transition hover:bg-[#f2f8f3] sm:px-4"
            >
              <FiEdit2 size={16} />
              Edit Profile
            </Link>

            <Link
              href={`/user/${userId}/withdraw`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#176b45] bg-[#176b45] px-3 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#153b29] sm:px-4"
            >
              <FiCreditCard size={16} />
              Withdraw
            </Link>

            <button
              type="button"
              onClick={handleShare}
              className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce8df] bg-white px-3 py-2.5 text-sm font-semibold text-[#176b45] transition hover:bg-[#f2f8f3] sm:col-span-1 sm:px-4"
            >
              {copied ? <FiCheck size={16} /> : <FiShare2 size={16} />}
              {copied ? "Link Copied" : "Share My Profile"}
            </button>
          </div>
        </div>

        {/* Bio and profile details */}
        <div className="mt-5 border-t border-[#edf1ed] pt-4">
          {bio && (
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
              {bio}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {location && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FiMapPin size={15} className="shrink-0 text-[#176b45]" />
                <span>{location}</span>
              </div>
            )}

            {joined && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FiCalendar size={15} className="shrink-0 text-[#176b45]" />
                <span>{joined}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
