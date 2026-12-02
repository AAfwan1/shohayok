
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
    throw new Error(data.message || "Withdrawal request failed.");
  }

  return data.data;
}

export const createWithdrawal = (payload) =>
  request("withdrawals", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getMyWithdrawals = () =>
  request("withdrawals/mine");

export const getAdminWithdrawals = (filters = {}) => {
  const query = new URLSearchParams(filters).toString();
  return request(`withdrawals/admin${query ? `?${query}` : ""}`);
};

export const updateWithdrawalStatus = (id, payload) =>
  request(`withdrawals/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
