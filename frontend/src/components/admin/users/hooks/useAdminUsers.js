
"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAdminUsers } from "@/lib/adminUserApi";

export default function useAdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await fetchAdminUsers({
          page,
          limit: 20,
          search,
          role,
          fromDate,
          toDate,
          signal: controller.signal,
        });

        setUsers(result.data.users || []);
        setPagination(
          result.data.pagination || {
            page,
            limit: 20,
            total: 0,
            totalPages: 0,
          }
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load users.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [page, search, role, fromDate, toDate, refreshKey]);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const changeRole = (value) => {
    setRole(value);
    setPage(1);
  };

  const changeFromDate = (value) => {
    setFromDate(value);
    setPage(1);
  };

  const changeToDate = (value) => {
    setToDate(value);
    setPage(1);
  };

  const clearDateFilters = () => {
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return {
    users,
    search,
    role,
    fromDate,
    toDate,
    page,
    pagination,
    loading,
    error,
    setPage,
    setSearch: changeSearch,
    setRole: changeRole,
    setFromDate: changeFromDate,
    setToDate: changeToDate,
    clearDateFilters,
    refresh,
  };
}
