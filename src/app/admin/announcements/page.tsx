
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  Send,
  Bell,
  ShieldCheck,
  Loader2,
  CheckCircle,
  AlertCircle,
  Megaphone,
} from "lucide-react";

export default function AdminAnnouncementsPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [recipientCount, setRecipientCount] = useState<number | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      if (data.user.app_metadata?.role !== "admin") {
        router.replace("/");
        return;
      }

      setAdminEmail(data.user.email || "");
      setLoading(false);
    }

    checkAdmin();
  }, [router, supabase]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setResult("");
    setRecipientCount(null);

    if (!title.trim() || !message.trim()) {
      setError("Please enter an announcement title and message.");
      return;
    }

    if (link.trim() && !link.trim().startsWith("/")) {
      setError("Please enter an internal website path beginning with /.");
      return;
    }

    setSending(true);

    const { data, error: sendError } = await supabase.rpc(
      "send_announcement",
      {
        p_title: title.trim(),
        p_message: message.trim(),
        p_link: link.trim() || null,
      }
    );

    if (sendError) {
      setError(sendError.message);
    } else {
      const count = Number(data);
      setRecipientCount(count);
      setResult("Announcement sent successfully!");

      setTitle("");
      setMessage("");
      setLink("");
    }

    setSending(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090711] text-white">
        <Loader2 size={35} className="animate-spin text-purple-400" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090711] px-5 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-purple-400"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        <header className="mt-9">
          <div className="flex items-center gap-3 text-purple-300">
            <ShieldCheck size={21} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Administrator Control
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-black sm:text-4xl">
            Announcement <span className="text-purple-400">Center</span>
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Send important updates and announcements to all AnimeVerse users.
          </p>

          <p className="mt-2 text-xs text-gray-500">
            Signed in as: {adminEmail}
          </p>
        </header>

        <section className="mt-9 rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-950/60 to-[#151020] p-6 sm:p-9">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
              <Megaphone size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Create Announcement
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Your announcement will be sent as a notification.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Announcement Title
              </label>

              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                placeholder="Example: New Anime Wallpapers Available!"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none transition focus:border-purple-500"
                disabled={sending}
                required
              />

              <p className="mt-2 text-right text-xs text-gray-500">
                {title.length}/150
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Announcement Message
              </label>

              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={2000}
                rows={6}
                placeholder="Write your announcement here..."
                className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm leading-7 outline-none transition focus:border-purple-500"
                disabled={sending}
                required
              />

              <p className="mt-2 text-right text-xs text-gray-500">
                {message.length}/2000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Internal Page Link (Optional)
              </label>

              <input
                value={link}
                onChange={(event) => setLink(event.target.value)}
                placeholder="/wallpapers"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none transition focus:border-purple-500"
                disabled={sending}
              />

              <p className="mt-2 text-xs text-gray-500">
                Example: /wallpapers, /news, /explore
              </p>
            </div>

            <div className="rounded-xl border border-purple-400/15 bg-purple-500/10 p-4">
              <div className="flex items-center gap-3">
                <Bell className="text-purple-300" size={22} />

                <div>
                  <p className="text-sm font-semibold">
                    All registered users
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Each user will receive this announcement in Notifications.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {result && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle size={19} />
                  {result}
                </div>

                <p className="mt-2">
                  {recipientCount} user
                  {recipientCount === 1 ? "" : "s"} received the announcement.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={sending || !title.trim() || !message.trim()}
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-purple-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Send size={19} />
              )}

              {sending ? "Sending Announcement..." : "Send to All Users"}
            </button>
          </form>
        </section>

        <footer className="mt-10 text-center text-xs text-gray-500">
          AnimeVerse Administration · Announcement Center
        </footer>
      </div>
    </main>
  );
}
