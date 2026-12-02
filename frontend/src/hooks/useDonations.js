
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDonationSummary,
  getReceivedDonations,
} from "@/lib/donationApi";

export function useDonations() {
  const [summary, setSummary] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryData, historyData] = await Promise.all([
        getDonationSummary(),
        getReceivedDonations(),
      ]);

      setSummary(summaryData);
      setDonations(historyData.donations || []);
    } catch (err) {
      setError(err.message || "Unable to load donation records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { summary, donations, loading, error, refresh };
}
