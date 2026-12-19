
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bell, Menu, X } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();

    async function getUnreadCount(userId) {
      const { count, error } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false);

      if (!error) setUnreadCount(count || 0);
    }

    async function getUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);

      if (data.user) {
        getUnreadCount(data.user.id);
      } else {
        setUnreadCount(0);
      }
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);

      if (session?.user) {
        getUnreadCount(session.user.id);
      } else {
        setUnreadCount(0);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    function handleResize() {
      if (window.innerWidth > 900) setMenuOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    setUnreadCount(0);
    closeMenu();
    window.location.href = "/";
  }

  return (
    <nav className="navbar">
      <a href="/" className="brand" onClick={closeMenu}>
        <span className="brand-icon">✦</span>
        ANIME<span>VERSE</span>
      </a>

      <div className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
        <a href="/" onClick={closeMenu}>Home</a>
        <a href="/wallpapers" onClick={closeMenu}>Wallpapers</a>
        <a href="/news" onClick={closeMenu}>Anime News</a>
        <a href="/explore" onClick={closeMenu}>Explore Anime</a>
        <a href="/characters" onClick={closeMenu}>Characters</a>
        <a href="/watchlist" onClick={closeMenu}>Watchlist</a>

        <a href="/recommendations" onClick={closeMenu}>
          Recommendations
        </a>

        {user ? (
          <>
            <a
              href="/notifications"
              onClick={closeMenu}
              aria-label={`Notifications, ${unreadCount} unread`}
              className="notification-nav-link"
            >
              <Bell size={18} />
              Notifications
              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </a>

            <a href="/favorites" onClick={closeMenu}>
              ♥ My Favorites
            </a>

            <a href="/profile" onClick={closeMenu}>
              My Profile
            </a>

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <a href="/login" onClick={closeMenu}>Login</a>
            <a href="/signup" onClick={closeMenu}>Join Us</a>
          </>
        )}
      </div>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>
    </nav>
  );
}
