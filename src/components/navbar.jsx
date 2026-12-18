
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function getUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    setMenuOpen(false);
    window.location.href = "/";
  }

  return (
    <nav className="navbar">
      <a href="/" className="brand">
        <span className="brand-icon">✦</span>
        ANIME<span>VERSE</span>
      </a>

      <div className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
        <a href="/" onClick={() => setMenuOpen(false)}>Home</a>
        <a href="/wallpapers" onClick={() => setMenuOpen(false)}>Wallpapers</a>
        <a href="/news" onClick={() => setMenuOpen(false)}>Anime News</a>
        <a href="/explore" onClick={() => setMenuOpen(false)}>Explore Anime</a>
        <a href="/characters" onClick={() => setMenuOpen(false)}>Characters</a>
        <a href="/watchlist" onClick={() => setMenuOpen(false)}>Watchlist</a>
        <a href="/recommendations" onClick={() => setMenuOpen(false)}>
          Recommendations
        </a>

        {user ? (
          <>
            <a href="/favorites" onClick={() => setMenuOpen(false)}>
              ♥ My Favorites
            </a>

            <a href="/profile" onClick={() => setMenuOpen(false)}>
              My Profile
            </a>

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <a href="/login" onClick={() => setMenuOpen(false)}>Login</a>
            <a href="/signup" onClick={() => setMenuOpen(false)}>Join Us</a>
          </>
        )}
      </div>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        ☰
      </button>
    </nav>
  );
}
