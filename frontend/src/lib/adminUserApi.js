
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function adminUserRequest(endpoint = "", options = {}) {
  const response = await fetch(
    `${API_URL}/api/admin/users${endpoint}`,
    {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || "Unable to complete request.");
  }

  return data;
}

export async function fetchAdminUsers({
  page = 1,
  limit = 20,
  search = "",
  role = "all",
  fromDate = "",
  toDate = "",
  signal,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) params.set("search", search.trim());
  if (role !== "all") params.set("role", role);
  if (fromDate) params.set("fromDate", fromDate);
  if (toDate) params.set("toDate", toDate);

  return adminUserRequest(`?${params.toString()}`, { signal });
}

export async function fetchAdminUserById(id, signal) {
  return adminUserRequest(`/${encodeURIComponent(id)}`, { signal });
}

export async function updateAdminUserRole(id, role) {
  return adminUserRequest(`/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
