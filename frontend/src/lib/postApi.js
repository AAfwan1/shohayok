
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function postRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}/api/posts${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const error = new Error(
      data.message || "Unable to process your request. Please try again."
    );

    error.status = response.status;
    throw error;
  }

  return data.data;
}

// PUBLIC POST FEED
export async function getPosts({ type, page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (type) params.set("type", type);

  const data = await postRequest(`?${params.toString()}`);

  if (!Array.isArray(data?.posts)) {
    throw new Error("Invalid server response.");
  }

  return data;
}

// PUBLIC SINGLE POST
export async function getPostById(postId) {
  if (!postId) throw new Error("Invalid post.");

  const data = await postRequest(`/${encodeURIComponent(postId)}`);

  if (!data?.post) {
    throw new Error("Post not found.");
  }

  return data.post;
}

// MY POSTS
export async function getMyPosts({ page = 1, limit = 9 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const data = await postRequest(`/mine?${params.toString()}`);

  if (!Array.isArray(data?.posts)) {
    throw new Error("Invalid server response.");
  }

  return data;
}

// GET ONE OF MY POSTS, INCLUDING PENDING/REJECTED
export async function getMyPostById(postId) {
  if (!postId) throw new Error("Invalid post.");

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await getMyPosts({ page, limit: 30 });

    const post = result.posts.find(
      (item) => String(item._id) === String(postId)
    );

    if (post) return post;

    totalPages = Math.max(
      1,
      Number(result.pagination?.pages || 1)
    );

    page += 1;
  }

  throw new Error("Post not found or you don't have permission to view it.");
}

// GET POST FOR DETAIL PAGE
// Public approved post first, then owner's private post if public returns 404.
export async function getPostForView(postId) {
  try {
    return await getPostById(postId);
  } catch (error) {
    if (error.status !== 404) throw error;

    return getMyPostById(postId);
  }
}

// ANOTHER USER'S PUBLIC POSTS
export async function getUserPosts(userId, { page = 1, limit = 9 } = {}) {
  if (!userId) throw new Error("Invalid user.");

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const data = await postRequest(
    `/user/${encodeURIComponent(userId)}?${params.toString()}`
  );

  if (!Array.isArray(data?.posts)) {
    throw new Error("Invalid server response.");
  }

  return data;
}

// CREATE POST
export async function createPost(postData) {
  return postRequest("", {
    method: "POST",
    body: JSON.stringify(postData),
  });
}

// UPDATE POST
export async function updatePost(postId, postData) {
  if (!postId) throw new Error("Invalid post.");

  return postRequest(`/${encodeURIComponent(postId)}`, {
    method: "PATCH",
    body: JSON.stringify(postData),
  });
}

// DELETE POST
export async function deletePost(postId) {
  if (!postId) throw new Error("Invalid post.");

  return postRequest(`/${encodeURIComponent(postId)}`, {
    method: "DELETE",
  });
}

// EVENT INTEREST
export async function getMyInterest(postId) {
  if (!postId) throw new Error("Invalid event.");

  const data = await postRequest(
    `/${encodeURIComponent(postId)}/interest`
  );

  return Boolean(data?.interested);
}

export async function addInterest(postId) {
  if (!postId) throw new Error("Invalid event.");

  return postRequest(`/${encodeURIComponent(postId)}/interest`, {
    method: "PUT",
  });
}

export async function removeInterest(postId) {
  if (!postId) throw new Error("Invalid event.");

  return postRequest(`/${encodeURIComponent(postId)}/interest`, {
    method: "DELETE",
  });
}

// SHARE POST
export async function sharePost(postId) {
  if (!postId) throw new Error("Invalid post.");

  return postRequest(`/${encodeURIComponent(postId)}/share`, {
    method: "POST",
  });
}

// UPLOAD POST IMAGE
import { uploadImage } from "@/lib/uploadImage";

export async function uploadPostImage(file) {
  return uploadImage(file, "post");
}

// INTERESTED USERS
export async function getInterestedUsers(
  postId,
  { page = 1, limit = 10 } = {}
) {
  if (!postId) throw new Error("Invalid event.");

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const data = await postRequest(
    `/${encodeURIComponent(postId)}/interests?${params.toString()}`
  );

  if (!Array.isArray(data?.users)) {
    throw new Error("Invalid interested users response.");
  }

  return data;
}
