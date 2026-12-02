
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
    throw new Error(data.message || "Donation request failed.");
  }

  return data.data;
}

export const initiateDonation = (payload) =>
  request("payments/donate", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getDonationSummary = () =>
  request("donations/summary");

export const getReceivedDonations = (page = 1, limit = 20) =>
  request(`donations/received?page=${page}&limit=${limit}`);

export const getDonationById = (id) =>
  request(`donations/${id}`);
