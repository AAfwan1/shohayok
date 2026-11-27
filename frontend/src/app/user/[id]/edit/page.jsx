
"use client";

import { Suspense, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";

import EditProfileForm from "@/components/profile/EditProfileForm";
import {
  ProfileLoading,
  ProfileError,
} from "@/components/profile/ProfileState";

function EditProfileContent() {
  const { id } = useParams();
  const router = useRouter();

  const authStatus = useSelector(
    (state) => state.auth.currentUserStatus
  );

  const profile = useSelector(
    (state) => state.user.profile
  );

  const ownId = profile?._id || profile?.id;

  useEffect(() => {
    if (authStatus !== "succeeded" || !ownId || !id) return;

    if (String(ownId) !== String(id)) {
      router.replace(`/user/${ownId}`);
    }
  }, [authStatus, ownId, id, router]);

  if (authStatus === "idle" || authStatus === "loading") {
    return <ProfileLoading />;
  }

  if (authStatus === "failed") {
    return (
      <ProfileError />
    );
  }

  if (!profile || !ownId) {
    return <ProfileError />;
  }

  if (String(ownId) !== String(id)) {
    return <ProfileLoading />;
  }

  return (
    <main className="min-h-screen bg-[#f8faf7] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <EditProfileForm profile={profile} />
      </div>
    </main>
  );
}

export default function EditProfilePage() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <EditProfileContent />
    </Suspense>
  );
}
