
"use client";

import Link from "next/link";
import {
  FiCheckCircle,
  FiEdit3,
  FiShare2,
} from "react-icons/fi";

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onShare,
}) {
  const name = profile.fullName || "Shohayok Member";
  const username = profile.username
    ? `@${profile.username}`
    : "";

  const profileId = profile.id || profile._id;

  return (
    <>
      <div className="relative h-48 overflow-hidden rounded-2xl bg-[#dce9df] sm:h-64 lg:h-72">
        {profile.coverImage && (
          <img
            src={profile.coverImage}
            alt="Profile cover"
            className="h-full w-full object-cover"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        <button
          type="button"
          onClick={onShare}
          aria-label="Share profile"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#183b2b] shadow hover:bg-gray-100"
        >
          <FiShare2 size={17} />
        </button>
      </div>

      <section className="relative -mt-14 px-4 sm:-mt-16 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="relative">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt={name}
                  className="h-28 w-28 rounded-2xl border-4 border-[#f8faf7] object-cover shadow sm:h-36 sm:w-36"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-[#f8faf7] bg-[#176b45] text-4xl font-bold text-white sm:h-36 sm:w-36">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="pb-1">
              <h1 className="text-2xl font-bold sm:text-3xl">
                {name}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {username}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pb-1">
            {isOwnProfile && profileId && (
              <Link
                href={`/user/${profileId}/edit`}
                className="flex items-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#125638]"
              >
                <FiEdit3 size={16} />
                Edit Profile
              </Link>
            )}

            <button
              type="button"
              onClick={onShare}
              className="flex items-center gap-2 rounded-xl border border-[#dce6dd] bg-white px-4 py-3 text-sm font-semibold transition hover:bg-[#edf5ee]"
            >
              <FiShare2 size={16} />
              Share
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
