
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type User = {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
};

export default function AdminUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function initialize() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      if (user.app_metadata?.role !== "admin") {
        router.replace("/");
        return;
      }

      await loadUsers();
    }

    initialize();
  }, []);

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load users.");
      }

      setUsers(result.users || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase();

    return users.filter(
      (user) =>
        user.email.toLowerCase().includes(query) ||
        user.full_name.toLowerCase().includes(query)
    );
  }, [users, search]);

  function formatDate(date: string | null) {
    if (!date) return "Never";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Unavailable";

    return parsed.toLocaleDateString();
  }

  return (
    <main className="min-h-screen bg-[#090914] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <button
          onClick={() => router.push("/admin")}
          className="mb-6 text-purple-400 hover:text-purple-300"
        >
          ← Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-purple-400 text-sm font-semibold tracking-widest">
              ANIMEVERSE ADMIN
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              User Management
            </h1>

            <p className="text-gray-400 mt-2">
              View and monitor registered AnimeVerse accounts.
            </p>
          </div>

          <button
            onClick={loadUsers}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold"
          >
            {loading ? "Refreshing..." : "↻ Refresh Users"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">Registered Users</p>
            <h2 className="text-3xl font-bold mt-2">
              {users.length}
            </h2>
          </div>

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">Confirmed Emails</p>
            <h2 className="text-3xl font-bold mt-2">
              {users.filter((user) => user.email_confirmed_at).length}
            </h2>
          </div>

          <div className="bg-[#151526] border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm">Filtered Results</p>
            <h2 className="text-3xl font-bold mt-2">
              {filteredUsers.length}
            </h2>
          </div>

        </div>

        <div className="bg-[#151526] border border-white/10 rounded-2xl p-5 mb-8">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full bg-[#090914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          />
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-16">
            Loading registered users...
          </p>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-400 mb-4">{error}</p>

            <button
              onClick={loadUsers}
              className="bg-purple-600 px-5 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <p className="text-center text-gray-400 py-16">
            No registered users found.
          </p>
        ) : (
          <div className="overflow-x-auto bg-[#151526] border border-white/10 rounded-2xl">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-gray-400 text-sm">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Last Login</th>
                  <th className="p-4">Email Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-t border-white/10 hover:bg-white/5"
                  >
                    <td className="p-4 font-medium">
                      {user.full_name || "Unnamed User"}
                    </td>

                    <td className="p-4 text-gray-300">
                      {user.email || "Unavailable"}
                    </td>

                    <td className="p-4 text-gray-400">
                      {formatDate(user.created_at)}
                    </td>

                    <td className="p-4 text-gray-400">
                      {formatDate(user.last_sign_in_at)}
                    </td>

                    <td className="p-4">
                      {user.email_confirmed_at ? (
                        <span className="text-green-400 text-sm">
                          Confirmed
                        </span>
                      ) : (
                        <span className="text-yellow-400 text-sm">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-gray-500 text-xs mt-5">
          Showing up to 100 registered accounts.
        </p>

      </div>
    </main>
  );
}
