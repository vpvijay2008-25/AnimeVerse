
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Film,
  Image,
  Newspaper,
  Users,
  Bell,
  LogOut,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");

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

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const sections = [
    {
      title: "Anime Management",
      description: "Explore and manage anime information and entries.",
      icon: Film,
      href: "/admin/anime",
      number: "01",
    },
    {
      title: "Wallpaper Management",
      description: "Manage wallpapers and gallery content.",
      icon: Image,
      href: "/admin/wallpapers",
      number: "02",
    },
    {
      title: "News Management",
      description: "View anime news and article feeds.",
      icon: Newspaper,
      href: "/admin/news",
      number: "03",
    },
    {
      title: "User Management",
      description: "View registered users and account information.",
      icon: Users,
      href: "/admin/users",
      number: "04",
    },
    {
      title: "Announcement Center",
      description: "Send notifications and important updates to all users.",
      icon: Bell,
      href: "/admin/announcements",
      number: "05",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090711] text-white px-4">
        <div className="text-center">
          <Sparkles
            className="mx-auto mb-4 animate-pulse text-purple-400"
            size={35}
          />
          <p className="text-sm text-gray-300">
            Checking administrator access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#090711] text-white">
      {/* ANIME BACKGROUND */}
      <div
        className="fixed inset-0 bg-cover bg-center opacity-30"
        style={{
          backgroundImage: "url('/wallpapers/naruto.jpg')",
        }}
      />

      <div className="fixed inset-0 bg-gradient-to-br from-[#090711]/95 via-[#10091d]/90 to-[#090711]/95" />

      <div className="fixed inset-0 bg-purple-950/10" />

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-72 border-r border-white/10 bg-[#0d0a17]/85 p-7 backdrop-blur-2xl lg:flex lg:flex-col">
        <Link href="/" className="text-2xl font-black tracking-tight">
          ANIME<span className="text-purple-400">VERSE</span>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-purple-400" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500">
            Administration
          </p>
        </div>

        <div className="mt-12">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-purple-400/20 bg-purple-500/15 px-4 py-3 text-purple-200 shadow-lg shadow-purple-950/20">
              <LayoutDashboard size={19} />
              <span className="text-sm font-semibold">Dashboard</span>
            </div>

            {sections.map((section) => {
              const Icon = section.icon;

              return (
                <Link
                  key={section.title}
                  href={section.href}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-gray-400 transition hover:border-white/10 hover:bg-white/5 hover:text-white"
                >
                  <Icon size={19} className="group-hover:text-purple-300" />
                  <span className="text-sm">{section.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto rounded-2xl border border-purple-400/15 bg-purple-500/10 p-4">
          <ShieldCheck className="mb-3 text-purple-300" size={23} />
          <p className="text-sm font-semibold">Administrator Access</p>
          <p className="mt-1 break-all text-xs text-gray-400">
            {adminEmail}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="relative z-10 w-full min-w-0 px-4 py-7 sm:px-8 sm:py-8 lg:ml-72 lg:w-[calc(100%-18rem)] lg:px-12">
        {/* HEADER */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 border-b border-white/10 pb-7 sm:pb-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-purple-300">
              <ShieldCheck size={19} />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
                Administrator Panel
              </span>
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Admin <span className="text-purple-400">Dashboard</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-gray-400 break-all">
              Welcome back, {adminEmail}
            </p>
          </div>

          <Link
            href="/"
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-purple-300/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-purple-300/50 hover:bg-purple-500/15"
          >
            Visit Website
            <ExternalLink size={16} />
          </Link>
        </header>

        {/* WELCOME BANNER */}
        <section className="relative mt-7 sm:mt-9 overflow-hidden rounded-2xl sm:rounded-3xl border border-purple-300/20 bg-gradient-to-r from-purple-950/80 via-[#24113f]/80 to-indigo-950/70 p-5 sm:p-10 shadow-2xl shadow-purple-950/20 backdrop-blur-xl">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-purple-300/20 bg-white/10 px-3 sm:px-4 py-2 text-[9px] sm:text-xs text-purple-200">
              <Sparkles size={14} />
              YOUR ANIMEVERSE CONTROL CENTER
            </div>

            <h2 className="text-xl sm:text-3xl font-bold leading-snug">
              Manage Your Anime Universe.
            </h2>

            <p className="mt-3 text-xs sm:text-sm leading-6 sm:leading-7 text-gray-300">
              Welcome to your central administration space. Manage anime,
              wallpapers, news and users from one dashboard.
            </p>
          </div>
        </section>

        {/* WEBSITE OVERVIEW */}
        <section className="mt-9 sm:mt-10">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-purple-300">
              Overview
            </p>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold">
              Website Statistics
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-gray-400">
              A quick overview of your AnimeVerse content.
            </p>
          </div>

          <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
            {[
              {
                title: "Anime Collection",
                value: "24+",
                description: "Popular anime entries",
                icon: Film,
              },
              {
                title: "Wallpapers",
                value: "12+",
                description: "Gallery collection",
                icon: Image,
              },
              {
                title: "Anime News",
                value: "Live RSS",
                description: "Connected news feeds",
                icon: Newspaper,
              },
              {
                title: "Registered Users",
                value: "Accounts",
                description: "User management",
                icon: Users,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="min-w-0 rounded-xl sm:rounded-2xl border border-white/10 bg-[#171322]/70 p-3 sm:p-6 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:border-purple-400/40 hover:bg-[#201832]/85"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 text-xs sm:text-sm text-gray-400 leading-relaxed">
                      {item.title}
                    </span>

                    <div className="shrink-0 rounded-lg sm:rounded-xl border border-purple-300/15 bg-purple-500/15 p-2 sm:p-3 text-purple-300">
                      <Icon size={17} className="sm:hidden" />
                      <Icon size={21} className="hidden sm:block" />
                    </div>
                  </div>

                  <p className="mt-4 sm:mt-6 text-xl sm:text-2xl font-black break-words">
                    {item.value}
                  </p>

                  <p className="mt-2 text-[10px] sm:text-xs text-gray-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* MANAGEMENT SECTIONS */}
        <section className="mt-10 sm:mt-12">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-purple-300">
              Control Center
            </p>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold">
              Management Sections
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-gray-400">
              Select a section to manage your website.
            </p>
          </div>

          <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {sections.map((section) => {
              const Icon = section.icon;

              return (
                <div
                  key={section.title}
                  className="group relative min-w-0 overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 bg-[#171322]/75 p-5 sm:p-7 backdrop-blur-xl transition hover:border-purple-400/40 hover:bg-[#211832]/90"
                >
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-purple-500/10 blur-2xl transition group-hover:bg-purple-500/20" />

                  <div className="relative z-10 flex items-center justify-between">
                    <div className="rounded-xl sm:rounded-2xl border border-purple-300/15 bg-purple-500/15 p-3 sm:p-4 text-purple-300">
                      <Icon size={23} className="sm:hidden" />
                      <Icon size={27} className="hidden sm:block" />
                    </div>

                    <span className="text-xs sm:text-sm font-bold tracking-widest text-gray-600">
                      {section.number}
                    </span>
                  </div>

                  <h3 className="relative z-10 mt-5 sm:mt-6 text-lg sm:text-xl font-bold">
                    {section.title}
                  </h3>

                  <p className="relative z-10 mt-2 text-xs sm:text-sm leading-6 text-gray-400">
                    {section.description}
                  </p>

                  <Link
                    href={section.href}
                    className="relative z-10 mt-5 sm:mt-6 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-purple-300 transition hover:text-white"
                  >
                    Open Section
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 sm:mt-16 border-t border-white/10 py-6 sm:py-7 text-center">
          <p className="text-sm font-semibold tracking-wider">
            ANIME<span className="text-purple-400">VERSE</span>
          </p>
          <p className="mt-2 text-[10px] sm:text-xs text-gray-500">
            Admin Control Center · © 2026 AnimeVerse
          </p>
        </footer>
      </main>
    </div>
  );
}
