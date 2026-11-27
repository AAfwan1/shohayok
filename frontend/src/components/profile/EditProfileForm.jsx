
"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiSave } from "react-icons/fi";

import ProfileField from "./ProfileField";
import ProfileImageEditor from "./ProfileImageEditor";

import { updateMyProfile } from "@/redux/features/user/userThunks";
import { uploadImage } from "@/lib/uploadImage";

export default function EditProfileForm({ profile }) {
  const dispatch = useDispatch();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: profile.fullName || "",
    username: profile.username || "",
    location: profile.location || "",
    bio: profile.bio || profile.aboutYou || "",
  });

  const [profileFile, setProfileFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const updates = { ...form };

      // Upload selected images before updating the profile.
      if (profileFile) {
        updates.profileImage = await uploadImage(
          profileFile,
          "profile"
        );
      }

      if (coverFile) {
        updates.coverImage = await uploadImage(
          coverFile,
          "cover"
        );
      }

      await dispatch(updateMyProfile(updates)).unwrap();

      router.push(`/user/${profile.id || profile._id}`);
    } catch (err) {
      setError(
        err?.message || "Unable to update your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Edit profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Update your personal information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          <FiArrowLeft />
          Back
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileImageEditor
          label="Profile picture"
          image={profile.profileImage}
          type="profile"
          onChange={(file) => setProfileFile(file)}
        />

        <ProfileImageEditor
          label="Cover picture"
          image={profile.coverImage}
          type="cover"
          onChange={(file) => setCoverFile(file)}
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          Personal information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <ProfileField
            label="Full name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Your full name"
            maxLength={100}
          />

          <ProfileField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="your_username"
            maxLength={20}
          />

          <div className="sm:col-span-2">
            <ProfileField
              label="Location"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Your city or area"
              maxLength={150}
            />
          </div>

          <div className="sm:col-span-2">
            <ProfileField
              label="About you"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell people a little about yourself..."
              maxLength={500}
              multiline
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <div className="mt-7 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#176b45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#125738] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiSave />
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
