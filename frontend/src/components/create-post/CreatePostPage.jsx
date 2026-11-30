"use client";

import Link from "next/link";
import { FiArrowLeft, FiAlertTriangle } from "react-icons/fi";

import useCreatePost from "@/hook/useCreatePost";

import PostTypeSelector from "@/components/create-post/PostTypeSelector";
import PostBasicFields from "@/components/create-post/PostBasicFields";
import EventFields from "@/components/create-post/EventFields";
import DonationFields from "@/components/create-post/DonationFields";
import PostImageUpload from "@/components/create-post/PostImageUpload";
import PostReviewNotice from "@/components/create-post/PostReviewNotice";

export default function CreatePostPage({ editPostId = null }) {
  const {
    type,
    setType,
    category,
    setCategory,
    images,
    setImages,
    initialValues,
    isEditing,
    loading,
    loadingPost,
    error,
    success,
    submitPost,
    confirmSubmit,
    cancelConfirmation,
    showConfirmation,
    setLocalError,
  } = useCreatePost(editPostId);

  if (loadingPost) {
    return (
      <div className="container-shell max-w-3xl py-20">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-2/3 rounded-lg bg-gray-200" />
          <div className="h-4 w-full rounded bg-gray-100" />
          <div className="h-96 rounded-2xl bg-gray-200" />
        </div>
      </div>
    );
  }

  if (isEditing && error && !initialValues.title) {
    return (
      <div className="container-shell max-w-3xl py-20">
        <div className="rounded-2xl border border-red-100 bg-white p-6">
          <h1 className="text-xl font-bold text-[#153b29]">
            Unable to load post
          </h1>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <Link
            href="/user/me"
            className="mt-5 inline-flex text-sm font-bold text-[#176b45]"
          >
            Return to your profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shell max-w-3xl py-10">
      <Link
        href={isEditing ? "/user/me" : "/"}
        className="inline-flex items-center gap-2 text-xs font-bold text-[#748078] transition hover:text-[#176b45]"
      >
        <FiArrowLeft />
        {isEditing ? "Back to profile" : "Back home"}
      </Link>

      <div className="mt-8">
        <span className="eyebrow">
          {isEditing ? "Update your contribution" : "Share something meaningful"}
        </span>

        <h1 className="mt-3 text-4xl font-black tracking-[-.05em] text-[#153b29]">
          {isEditing ? "Edit your post." : "Create a new post."}
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#748078]">
          {isEditing
            ? "Update your event or donation request. Your changes will be reviewed before the post becomes public again."
            : "Share an event or donation request with your community. Every submission is reviewed by the Shohayok team before becoming public."}
        </p>
      </div>

      <form
        onSubmit={submitPost}
        className="mt-8 space-y-6 rounded-2xl border border-[#e6ebe5] bg-white p-6 md:p-8"
      >
        <PostTypeSelector
          value={type}
          onChange={setType}
          disabled={loading || isEditing}
        />

        <PostBasicFields
          type={type}
          category={category}
          setCategory={setCategory}
          disabled={loading}
          values={initialValues}
        />

        {type === "event" ? (
          <EventFields
            disabled={loading}
            values={initialValues}
          />
        ) : (
          <DonationFields
            disabled={loading}
            values={initialValues}
          />
        )}

        <PostImageUpload
          images={images}
          setImages={setImages}
          disabled={loading}
          onError={setLocalError}
        />

        <PostReviewNotice />

        {isEditing && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Editing this post will send it back for review. It will not be
            publicly visible until an admin or moderator approves it.
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-xl bg-[#edf4ed] p-3 text-xs font-bold text-[#176b45]"
          >
            {isEditing
              ? "Your changes have been submitted. Your post is waiting for review."
              : "Your post has been submitted successfully and is waiting for review."}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || success}
          className="btn-primary w-full !text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="!text-white">
            {loading
              ? "Please wait..."
              : isEditing
                ? "Review changes"
                : "Submit for review"}
          </span>
        </button>
      </form>

      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-confirm-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <FiAlertTriangle size={21} />
            </div>

            <h2
              id="edit-confirm-title"
              className="mt-4 text-lg font-bold text-gray-900"
            >
              Submit these changes?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Your post will return to pending status after editing. It
              will only become publicly visible again after admin or
              moderator approval.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelConfirmation}
                disabled={loading}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Go back
              </button>

              <button
                type="button"
                onClick={confirmSubmit}
                disabled={loading}
                className="rounded-xl bg-[#176b45] px-5 py-2.5 text-sm font-semibold !text-white hover:bg-[#125638] disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Confirm changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
