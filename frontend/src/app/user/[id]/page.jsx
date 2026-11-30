
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { FiShield } from "react-icons/fi";

import { clearPublicProfile } from "@/redux/features/user/userSlice";
import { fetchPublicProfile } from "@/redux/features/user/userThunks";

import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileDetails from "@/components/profile/ProfileDetails";
import ProfilePosts from "@/components/profile/ProfilePosts";

import {
  ProfileLoading,
  ProfileError,
} from "@/components/profile/ProfileState";

function UserProfileContent() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [shareError, setShareError] = useState(false);

  const authStatus = useSelector(
    (state) => state.auth.currentUserStatus
  );

  const ownProfile = useSelector(
    (state) => state.user.profile
  );

  const publicProfile = useSelector(
    (state) => state.user.publicProfile
  );

  const publicProfileStatus = useSelector(
    (state) => state.user.publicProfileStatus
  );

  const ownId = ownProfile?._id || ownProfile?.id;

  const isOwnProfile =
    Boolean(ownId) && String(ownId) === String(id);

  useEffect(() => {
    if (!id || authStatus === "idle" || authStatus === "loading") {
      return;
    }

    if (isOwnProfile) {
      dispatch(clearPublicProfile());
      return;
    }

    dispatch(fetchPublicProfile(String(id)));

    return () => {
      dispatch(clearPublicProfile());
    };
  }, [id, authStatus, isOwnProfile, dispatch]);

  const currentProfile = isOwnProfile
    ? ownProfile
    : publicProfile;

  const isLoading =
    authStatus === "idle" ||
    authStatus === "loading" ||
    (!isOwnProfile &&
      (publicProfileStatus === "idle" ||
        publicProfileStatus === "loading"));

  const handleShareProfile = async () => {
    if (!currentProfile) return;

    const shareData = {
      title: `${currentProfile.fullName || "Shohayok Member"} | Shohayok`,
      text: `View ${currentProfile.fullName || "this member"}'s profile on Shohayok.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
      }
    } catch {
      setShareError(true);
    }
  };

  if (isLoading) {
    return <ProfileLoading />;
  }

  if (
    !currentProfile ||
    (!isOwnProfile && publicProfileStatus !== "succeeded")
  ) {
    return <ProfileError />;
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] pb-16 text-[#183b2b]">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <ProfileHeader
          profile={currentProfile}
          isOwnProfile={isOwnProfile}
          onShare={handleShareProfile}
        />

        <ProfileDetails profile={currentProfile} />

        {shareError && (
          <p className="mt-3 text-sm text-gray-500">
            Sharing is currently unavailable.
          </p>
        )}

        <ProfilePosts
          key={`${id}-${isOwnProfile ? "own" : "public"}`}
          userId={String(id)}
          isOwnProfile={isOwnProfile}
        />

        <section className="mt-12 rounded-2xl border border-[#e2ece3] bg-[#edf5ee] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#176b45]">
              <FiShield size={20} />
            </div>

            <div>
              <h3 className="font-bold">
                Community trust matters
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Shohayok reviews submitted posts before they become
                publicly visible. Only approved activities appear
                on member profiles.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function UserProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <UserProfileContent />
    </Suspense>
  );
}
