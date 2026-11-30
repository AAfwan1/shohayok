"use client";

import { useParams } from "next/navigation";
import CreatePostPage from "@/components/create-post/CreatePostPage";

export default function EditPostPage() {
  const params = useParams();
  const id = params?.id;

  if (!id) return null;

  return <CreatePostPage editPostId={String(id)} />;
}