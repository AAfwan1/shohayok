const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function adminPostRequest(endpoint, options = {}) {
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
      data.message || "Unable to process your request."
    );

    error.status = response.status;
    throw error;
  }

  return data.data;
}

export async function getAdminPosts(params = {}, signal) {
  const query = new URLSearchParams();

  query.set("page", String(params.page || 1));
  query.set("limit", String(params.limit || 10));
  query.set("status", params.status || "all");

  if (params.type && params.type !== "all") {
    query.set("type", params.type);
  }

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.fromDate) query.set("fromDate", params.fromDate);
  if (params.toDate) query.set("toDate", params.toDate);

  return adminPostRequest(
    `/moderation?${query.toString()}`,
    { signal }
  );
}

export async function moderateAdminPost(postId, status, rejectionReason = "") {
  if (!postId) throw new Error("Invalid post.");

  return adminPostRequest(
    `/${encodeURIComponent(postId)}/moderation`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, rejectionReason }),
    }
  );
}