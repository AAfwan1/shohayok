
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function userRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}/api/users/${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || "Unable to process your request. Please try again."
    );
  }

  if (!data?.data?.user) {
    throw new Error("Invalid server response.");
  }

  return data.data.user;
}

export function getMyProfile() {
  return userRequest("me");
}

export function updateMyProfile(profileData) {
  return userRequest("me/profile", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
}

export function getPublicProfile(userId) {
  if (!userId || typeof userId !== "string") {
    throw new Error("Invalid profile.");
  }

  return userRequest(encodeURIComponent(userId));
}
