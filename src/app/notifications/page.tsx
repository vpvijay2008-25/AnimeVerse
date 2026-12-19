
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  ArrowLeft,
  Inbox,
  Sparkles,
} from "lucide-react";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const supabase = createClient();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data: userData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !userData.user) {
      setError("Please log in to view your notifications.");
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setNotifications((data ?? []) as Notification[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const markAsRead = async (id: string) => {
    setUpdating(true);

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, is_read: true }
            : notification
        )
      );
    }

    setUpdating(false);
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    setUpdating(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      setError("Please log in again.");
      setUpdating(false);
      return;
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userData.user.id)
      .eq("is_read", false);

    if (error) {
      setError(error.message);
    } else {
      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );
    }

    setUpdating(false);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="min-h-screen bg-[#09090f] px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-10">
          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-purple-400"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-purple-400">
                <Sparkles size={18} />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  AnimeVerse Activity
                </span>
              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Notifications
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Stay updated with your AnimeVerse activity.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
              <Bell className="text-purple-400" size={23} />
              <div>
                <p className="text-2xl font-bold">{unreadCount}</p>
                <p className="text-xs text-gray-400">Unread notifications</p>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Your Activity</h2>

          <button
            onClick={markAllAsRead}
            disabled={updating || unreadCount === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm font-semibold text-purple-300 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={17} />
            Mark All as Read
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
            {error.includes("log in") && (
              <Link href="/login" className="ml-2 underline">
                Login
              </Link>
            )}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center gap-3 text-gray-400">
            <Loader2 className="animate-spin" size={22} />
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-20 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10">
              <Inbox size={32} className="text-purple-400" />
            </div>

            <h3 className="text-xl font-bold">You're all caught up!</h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-400">
              You don't have any notifications yet. Check back later for
              updates.
            </p>

            <Link
              href="/explore"
              className="mt-6 inline-flex rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold transition hover:bg-purple-500"
            >
              Explore Anime
            </Link>
          </div>
        ) : (
          /* Notification List */
          <div className="space-y-3">
            {notifications.map((notification) => (
              <article
                key={notification.id}
                className={`rounded-2xl border p-5 transition ${
                  notification.is_read
                    ? "border-white/5 bg-white/[0.025]"
                    : "border-purple-500/20 bg-purple-500/[0.06]"
                }`}
              >
                <div className="flex gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      notification.is_read
                        ? "bg-white/5 text-gray-400"
                        : "bg-purple-500/15 text-purple-400"
                    }`}
                  >
                    <Bell size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">
                        {notification.title}
                      </h3>

                      {!notification.is_read && (
                        <span className="rounded-full bg-purple-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-400">
                      {notification.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={13} />
                        {formatDate(notification.created_at)}
                      </span>

                      <div className="flex flex-wrap items-center gap-3">
                        {notification.link && (
                          <Link
                            href={notification.link}
                            onClick={() => {
                              if (!notification.is_read) {
                                markAsRead(notification.id);
                              }
                            }}
                            className="text-xs font-semibold text-purple-400 hover:text-purple-300"
                          >
                            View Details →
                          </Link>
                        )}

                        {!notification.is_read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            disabled={updating}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 transition hover:text-green-400 disabled:opacity-50"
                          >
                            <Check size={15} />
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-10 border-t border-white/5 pt-6 text-center">
          <p className="text-xs text-gray-500">
            AnimeVerse — Your Anime World, All in One Place.
          </p>
        </div>
      </div>
    </main>
  );
}
