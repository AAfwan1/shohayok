
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

import useAdminUsers from "./hooks/useAdminUsers";
import UserFilters from "./UserFilters";
import UsersTable from "./UsersTable";
import UserDetails from "./UserDetails";

import {
  fetchAdminUserById,
  updateAdminUserRole,
} from "@/lib/adminUserApi";

export default function UsersPage() {
  const router = useRouter();
  const currentUser = useSelector((state) => state.auth?.user);
  const currentUserId = currentUser?._id || currentUser?.id;

const {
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
  setSearch,
  setRole,
  setFromDate,
  setToDate,
  clearDateFilters,
  refresh,
} = useAdminUsers();

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  async function openDetails(id) {
    setSelectedUser(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const result = await fetchAdminUserById(id);
      setSelectedUser(result.data.user);
    } catch (err) {
      setDetailsError(err.message || "Unable to load user details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  async function changeUserRole(id, nextRole) {
    setUpdatingUserId(id);
    setNotice("");

    try {
      await updateAdminUserRole(id, nextRole);
      setNotice(
        nextRole === "modaretor"
          ? "User promoted to moderator."
          : "Moderator role removed."
      );
      refresh();

      if (selectedUser && String(selectedUser._id) === String(id)) {
        const result = await fetchAdminUserById(id);
        setSelectedUser(result.data.user);
      }
    } catch (err) {
      setNotice(err.message || "Unable to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  function openUserDashboard(id) {
    router.push(`/user/${id}/dashboard`);
  }

  return (
    <div className="mx-auto max-w-[1600px]">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#153b29] sm:text-3xl">
            Users
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Search, manage roles and view member accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Refresh users
        </button>
      </div>

      {notice && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e8eee9] bg-white p-5">
          <p className="text-sm text-gray-500">Total users</p>
          <p className="mt-1 text-2xl font-bold text-[#153b29]">
            {pagination.total.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8eee9] bg-white p-5">
          <p className="text-sm text-gray-500">Showing on this page</p>
          <p className="mt-1 text-2xl font-bold text-[#153b29]">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e8eee9] bg-white p-5">
          <p className="text-sm text-gray-500">Total pages</p>
          <p className="mt-1 text-2xl font-bold text-[#153b29]">
            {pagination.totalPages}
          </p>
        </div>
      </div>

      <div className="mb-4">
<UserFilters
  search={search}
  onSearchChange={setSearch}
  role={role}
  onRoleChange={setRole}
  fromDate={fromDate}
  onFromDateChange={setFromDate}
  toDate={toDate}
  onToDateChange={setToDate}
  onClearDates={clearDateFilters}
/>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-semibold text-red-700">
            Unable to load users
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={refresh}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <UsersTable
            users={users}
            loading={loading}
            onOpenUser={openUserDashboard}
            onViewDetails={openDetails}
            onChangeRole={changeUserRole}
            updatingUserId={updatingUserId}
            currentUserId={currentUserId}
          />

          <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages || 1}
              {" · "}
              {pagination.total} users
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={
                  page >= pagination.totalPages || loading ||
                  pagination.totalPages === 0
                }
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {(selectedUser || detailsLoading || detailsError) && (
        <UserDetails
          user={selectedUser}
          loading={detailsLoading}
          error={detailsError}
          onClose={() => {
            setSelectedUser(null);
            setDetailsError("");
          }}
        />
      )}
    </div>
  );
}
