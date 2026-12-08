
"use client";

import { useState } from "react";

type Role = "customer" | "technician" | "admin";

type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  joinedDate: string;
  initials: string;
  isCurrentAdmin?: boolean;
};

const initialUsers: User[] = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@fixmate.com",
    role: "admin",
    joinedDate: "Nov 10, 2026",
    initials: "AU",
    isCurrentAdmin: true,
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    email: "nusrat@gmail.com",
    role: "customer",
    joinedDate: "Nov 15, 2026",
    initials: "NJ",
  },
  {
    id: 3,
    name: "Rahim Ahmed",
    email: "rahim@gmail.com",
    role: "technician",
    joinedDate: "Nov 18, 2026",
    initials: "RA",
  },
  {
    id: 4,
    name: "Tanvir Hasan",
    email: "tanvir@gmail.com",
    role: "customer",
    joinedDate: "Nov 20, 2026",
    initials: "TH",
  },
  {
    id: 5,
    name: "Sakib Ahmed",
    email: "sakib@gmail.com",
    role: "technician",
    joinedDate: "Nov 23, 2026",
    initials: "SA",
  },
  {
    id: 6,
    name: "Farhana Islam",
    email: "farhana@gmail.com",
    role: "customer",
    joinedDate: "Nov 27, 2026",
    initials: "FI",
  },
];

const roleStyles: Record<Role, string> = {
  admin: "bg-purple-100 text-purple-700",
  technician: "bg-blue-100 text-blue-700",
  customer: "bg-[#F0E8DC] text-[#806047]",
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const updateRole = (userId: number, newRole: Role) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId ? { ...user, role: newRole } : user
      )
    );
  };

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

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Users
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#302820]">
          Manage Users
        </h1>
        <p className="mt-2 text-sm text-[#77716B]">
          View platform users and manage their account roles.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Total Users</p>
          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {users.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {totalCustomers}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Technicians</p>
          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {totalTechnicians}
          </h2>
        </div>
      </div>

      {/* User table */}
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
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-4 py-2.5 text-sm outline-none focus:border-[#98745B] sm:w-64"
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm outline-none focus:border-[#98745B]"
            >
              <option value="all">All Roles</option>
              <option value="customer">Customer</option>
              <option value="technician">Technician</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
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
                <tr key={user.id} className="hover:bg-[#FFFCF7]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0E1CC] text-sm font-bold text-[#806047]">
                        {user.initials}
                      </div>
                      <span className="whitespace-nowrap text-sm font-medium text-[#302820]">
                        {user.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#77716B]">
                    {user.email}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyles[user.role]}`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm text-[#77716B]">
                    {user.joinedDate}
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={user.role}
                      disabled={user.isCurrentAdmin}
                      onChange={(e) =>
                        updateRole(user.id, e.target.value as Role)
                      }
                      className="rounded-lg border border-[#EAE4DC] bg-white px-3 py-2 text-sm capitalize text-[#302820] outline-none focus:border-[#98745B] disabled:cursor-not-allowed disabled:bg-[#F5F2ED] disabled:text-[#99918A]"
                    >
                      <option value="customer">Customer</option>
                      <option value="technician">Technician</option>
                      <option value="admin">Admin</option>
                    </select>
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
      </div>
    </div>
  );
}
