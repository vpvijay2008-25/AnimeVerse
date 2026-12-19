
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
    <main className="min-h-screen w-full overflow-x-hidden bg-[#090914] px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">

        <button
          onClick={() => router.push("/admin")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-purple-400 transition hover:text-purple-300 sm:text-base"
        >
          ← Back to Dashboard
        </button>

        {/* Page Heading */}
        <div className="mb-7 flex min-w-0 flex-col gap-4 sm:mb-8 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-widest text-purple-400 sm:text-sm">
              ANIMEVERSE ADMIN
            </p>

            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
              User Management
            </h1>

            <p className="mt-2 text-xs leading-relaxed text-gray-400 sm:text-sm md:text-base">
              View and monitor registered AnimeVerse accounts.
            </p>
          </div>

          <button
            onClick={loadUsers}
            disabled={loading}
            className="w-full rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-700 disabled:opacity-50 sm:text-base md:w-auto md:shrink-0"
          >
            {loading ? "Refreshing..." : "↻ Refresh Users"}
          </button>
        </div>

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:mb-8 sm:gap-4 lg:grid-cols-3">

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 sm:p-6">
            <p className="text-xs text-gray-400 sm:text-sm">
              Registered Users
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              {users.length}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 sm:p-6">
            <p className="text-xs text-gray-400 sm:text-sm">
              Confirmed Emails
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              {users.filter((user) => user.email_confirmed_at).length}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4 min-[480px]:col-span-2 sm:p-6 lg:col-span-1">
            <p className="text-xs text-gray-400 sm:text-sm">
              Filtered Results
            </p>
            <h2 className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
              {filteredUsers.length}
            </h2>
          </div>

        </section>

        {/* Search */}
        <section className="mb-7 rounded-2xl border border-white/10 bg-[#151526] p-3 sm:mb-8 sm:p-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full min-w-0 rounded-xl border border-white/10 bg-[#090914] px-4 py-3 text-sm outline-none transition focus:border-purple-500 sm:text-base"
          />
        </section>

        {/* User Results */}
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            Loading registered users...
          </div>
        ) : error ? (
          <div className="px-4 py-12 text-center sm:py-16">
            <p className="mb-4 break-words text-sm text-red-400">
              {error}
            </p>

            <button
              onClick={loadUsers}
              className="rounded-lg bg-purple-600 px-5 py-2.5 text-sm transition hover:bg-purple-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-400">
            No registered users found.
          </div>
        ) : (
          <>
            {/* Mobile User Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredUsers.map((user) => (
                <article
                  key={user.id}
                  className="min-w-0 rounded-2xl border border-white/10 bg-[#151526] p-4"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words text-sm font-semibold">
                        {user.full_name || "Unnamed User"}
                      </h2>

                      <p className="mt-1 break-all text-xs leading-relaxed text-gray-400">
                        {user.email || "Unavailable"}
                      </p>
                    </div>

                    {user.email_confirmed_at ? (
                      <span className="shrink-0 rounded-full bg-green-500/10 px-2.5 py-1 text-[10px] font-medium text-green-400">
                        Confirmed
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-yellow-500/10 px-2.5 py-1 text-[10px] font-medium text-yellow-400">
                        Pending
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-500 sm:text-xs">
                        Joined
                      </p>
                      <p className="mt-1 break-words text-xs text-gray-300">
                        {formatDate(user.created_at)}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-500 sm:text-xs">
                        Last Login
                      </p>
                      <p className="mt-1 break-words text-xs text-gray-300">
                        {formatDate(user.last_sign_in_at)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Tablet and Desktop Table */}
            <div className="hidden overflow-x-auto rounded-2xl border border-white/10 bg-[#151526] md:block">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-white/5 text-xs text-gray-400 lg:text-sm">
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
                      className="border-t border-white/10 transition hover:bg-white/5"
                    >
                      <td className="max-w-[200px] break-words p-4 text-sm font-medium">
                        {user.full_name || "Unnamed User"}
                      </td>

                      <td className="max-w-[240px] break-all p-4 text-sm text-gray-300">
                        {user.email || "Unavailable"}
                      </td>

                      <td className="whitespace-nowrap p-4 text-sm text-gray-400">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="whitespace-nowrap p-4 text-sm text-gray-400">
                        {formatDate(user.last_sign_in_at)}
                      </td>

                      <td className="p-4">
                        {user.email_confirmed_at ? (
                          <span className="text-sm text-green-400">
                            Confirmed
                          </span>
                        ) : (
                          <span className="text-sm text-yellow-400">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <p className="mt-5 text-xs leading-relaxed text-gray-500">
          Showing up to 100 registered accounts.
        </p>

      </div>
    </main>
  );
}
