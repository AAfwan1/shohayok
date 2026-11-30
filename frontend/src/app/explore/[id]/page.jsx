
"use client";

import { useParams } from "next/navigation";
import PostDetailPage from "@/components/posts/PostDetailPage";

export default function DonationDetailsPage() {
  const params = useParams();

  return (
    <PostDetailPage
      postId={params?.id}
      expectedType="donation_request"
    />
  );
}
