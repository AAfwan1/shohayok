"use client";

import { FiInfo } from "react-icons/fi";

export default function PostReviewNotice() {
  return (
    <div className="flex gap-3 rounded-xl bg-[#fff7ed] p-4 text-[#a65a25]">
      <FiInfo className="mt-0.5 shrink-0" />

      <p className="text-xs leading-5">
        Your post will remain private while pending review. It will only
        appear publicly after an administrator or moderator approves it.
      </p>
    </div>
  );
}