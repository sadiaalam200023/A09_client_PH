

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  
  FiShield,
  FiSearch,
  FiRefreshCw,
} from "react-icons/fi";

type Role = "customer" | "technician" | "admin";

type User = {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  joinedDate: string;
  isCurrentAdmin: boolean;
};

const roleStyles: Record<Role, string> = {
  admin: "bg-purple-100 text-purple-700",
  technician: "bg-blue-100 text-blue-700",
  customer: "bg-[#F0E8DC] text-[#806047]",
};

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
}

function formatDate(date: string) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ManageUsersPage() {
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isAdmin = session?.user?.role === "admin";

  // Fetch real users from MongoDB.
  
  useEffect(() => {
  if (isPending || !isAdmin) return;

  let cancelled = false;

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch users."
        );
      }

      if (!cancelled) {
        setUsers(data.users || []);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchUsers();

  return () => {
    cancelled = true;
  };
}, [isPending, isAdmin]);
 

  // Update role in Better Auth and MongoDB.
  const updateRole = async (
    userId: string,
    newRole: Role
  ) => {
    const selectedUser = users.find(
      (user) => user.id === userId
    );

    if (!selectedUser) return;

    if (selectedUser.isCurrentAdmin) {
      toast.error("You cannot change your own role.");
      return;
    }

    if (selectedUser.role === newRole) return;

    setUpdatingId(userId);

    try {
      const response = await fetch(
        `/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: newRole,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update user role."
        );
      }

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId
            ? { ...user, role: newRole }
            : user
        )
      );

      toast.success(data.message || "Role updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and role filtering.
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const totalTechnicians = users.filter(
    (user) => user.role === "technician"
  ).length;

  const totalCustomers = users.filter(
    (user) => user.role === "customer"
  ).length;

  // Authentication loading.
  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  // Guest access.
  if (!session?.user) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <FiShield className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <Link
          href="/sign-in"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // Admin-only access.
  if (!isAdmin) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <FiShield className="mb-4 text-5xl text-red-500" />

        <h2 className="text-xl font-bold text-[#302820]">
          Access Denied
        </h2>

        <p className="mt-2 text-sm text-[#77716B]">
          Only administrators can manage users.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Users
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#302820] sm:text-3xl">
          Manage Users
        </h1>

        <p className="mt-2 text-sm text-[#77716B]">
          View platform users and manage their account roles.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Total Users</p>

          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {loading ? "..." : users.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Customers</p>

          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {loading ? "..." : totalCustomers}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Technicians</p>

          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {loading ? "..." : totalTechnicians}
          </h2>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAE4DC] p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#302820]">
              All Users
            </h2>

            <p className="mt-1 text-sm text-[#77716B]">
              Manage customer, technician, and admin accounts.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98745B]" />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#98745B] sm:w-64"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm outline-none focus:border-[#98745B]"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customer</option>
              <option value="technician">Technician</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-[#98745B]" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn mt-4 gap-2 border-none bg-[#FFC928] text-[#302820]"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left">
                <thead className="bg-[#FFF8EC] text-xs uppercase tracking-wide text-[#77716B]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Joined Date</th>
                    <th className="px-5 py-4 font-semibold">Manage Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EBE4]">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-[#FFFCF7]"
                    >
                      {/* Photo and Name */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              className="h-10 w-10 shrink-0 rounded-full border border-[#EAE4DC] object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0E1CC] text-sm font-bold text-[#806047]">
                              {getInitials(user.name)}
                            </div>
                          )}

                          <span className="whitespace-nowrap text-sm font-medium text-[#302820]">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 text-sm text-[#77716B]">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyles[user.role]}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-[#77716B]">
                        {formatDate(user.joinedDate)}
                      </td>

                      {/* Role Management */}
                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={
                            user.isCurrentAdmin ||
                            updatingId === user.id
                          }
                          onChange={(event) =>
                            updateRole(
                              user.id,
                              event.target.value as Role
                            )
                          }
                          className="rounded-lg border border-[#EAE4DC] bg-white px-3 py-2 text-sm capitalize text-[#302820] outline-none focus:border-[#98745B] disabled:cursor-not-allowed disabled:bg-[#F5F2ED] disabled:text-[#99918A]"
                        >
                          <option value="customer">Customer</option>
                          <option value="technician">Technician</option>
                          <option value="admin">Admin</option>
                        </select>

                        {updatingId === user.id && (
                          <p className="mt-1 text-xs text-[#98745B]">
                            Updating...
                          </p>
                        )}

                        {user.isCurrentAdmin && (
                          <p className="mt-1 text-xs text-[#99918A]">
                            Your account
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-[#77716B]"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#EAE4DC] px-5 py-4 text-sm text-[#77716B]">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          </>
        )}
      </div>
    </div>
  );
}
