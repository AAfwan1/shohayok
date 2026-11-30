
"use client";

import { useCallback, useEffect, useState } from "react";
import { getPosts } from "@/lib/postApi";

export default function useDonationRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getPosts({
        type: "donation_request",
        page: 1,
        limit: 12,
      });

      setRequests(result.posts);
    } catch (err) {
      setError(
        err.message || "Unable to load donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return {
    requests,
    loading,
    error,
    refreshRequests: loadRequests,
  };
}
