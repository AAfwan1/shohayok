const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "");

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}/api/${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data.data;
}

export const getAdminDonations = () =>
  request("donations/admin");

export const getAdminWithdrawals = () =>
  request("withdrawals/admin");

export const processWithdrawal = (id, payload) =>
  request(`withdrawals/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });