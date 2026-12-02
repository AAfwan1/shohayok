
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getMyWithdrawals,
  createWithdrawal,
} from "@/lib/withdrawalApi";

export function useWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyWithdrawals();
      setWithdrawals(data.withdrawals || []);
    } catch (err) {
      setError(err.message || "Unable to load withdrawals.");
    } finally {
      setLoading(false);
    }
  }, []);

  const submit = async (payload) => {
    setSubmitting(true);
    setError("");

    try {
      const data = await createWithdrawal(payload);
      await refresh();
      return data.withdrawal;
    } catch (err) {
      setError(err.message || "Unable to submit withdrawal.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    withdrawals,
    loading,
    submitting,
    error,
    refresh,
    submit,
  };
}
