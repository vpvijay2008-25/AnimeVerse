
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  User,
  Mail,
  Camera,
  Heart,
  Bookmark,
  FolderHeart,
  LogOut,
  Edit3,
  Check,
  X,
  Sparkles,
  Image as ImageIcon,
  ShieldCheck,
  Loader2,
  ArrowUpRight,
  Clapperboard,
  Star,
} from "lucide-react";

const animeGenres = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Sports",
  "Supernatural",
  "Thriller",
];

type FavouriteWallpaper = {
  id: number;
  wallpaper_id: number;
  wallpaper_title: string;
  anime_title: string;
  wallpaper_image: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [editName, setEditName] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>([]);
  const [savingGenres, setSavingGenres] = useState(false);

  const [favoriteWallpapers, setFavoriteWallpapers] = useState<
    FavouriteWallpaper[]
  >([]);
  const [loadingWallpapers, setLoadingWallpapers] = useState(true);
  const [removingWallpaper, setRemovingWallpaper] = useState<number | null>(
    null
  );

  useEffect(() => {
    let active = true;

    async function getProfile() {
      const supabase = createClient();
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      const user = data.user;
      const userName = user.user_metadata?.full_name || "Anime Lover";

      setUserId(user.id);
      setName(userName);
      setEditName(userName);
      setEmail(user.email || "");
      setAvatarUrl(user.user_metadata?.avatar_url || "");
      setFavoriteGenres(user.user_metadata?.favorite_genres || []);

      const { data: wallpaperData, error: wallpaperError } =
        await supabase
          .from("favourite_wallpapers")
          .select(
            "id, wallpaper_id, wallpaper_title, anime_title, wallpaper_image"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

      if (!active) return;

      if (wallpaperError) {
        console.error("Favourite wallpapers error:", wallpaperError);
        setErrorMessage("Unable to load favourite wallpapers.");
      } else {
        setFavoriteWallpapers(wallpaperData || []);
      }

      setLoadingWallpapers(false);
      setLoading(false);
    }

    getProfile();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setMessage("");
    setErrorMessage("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleAvatarUpload() {
    if (!selectedFile || !userId) {
      setErrorMessage("Please select an image first.");
      return;
    }

    setUploading(true);
    setMessage("");
    setErrorMessage("");

    const supabase = createClient();

    const safeFileName = selectedFile.name.replace(
      /[^a-zA-Z0-9.-]/g,
      "_"
    );

    const filePath = `${userId}/${Date.now()}-${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, selectedFile, {
        contentType: selectedFile.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setErrorMessage(uploadError.message);
      setUploading(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    const newAvatarUrl = publicData.publicUrl;

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        avatar_url: newAvatarUrl,
      },
    });

    if (updateError) {
      setErrorMessage(updateError.message);
      setUploading(false);
      return;
    }

    setAvatarUrl(newAvatarUrl);
    setSelectedFile(null);
    setPreviewUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setMessage("Profile picture uploaded successfully!");
    setUploading(false);
  }

  async function handleSaveGenres() {
    setSavingGenres(true);
    setMessage("");
    setErrorMessage("");

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      data: {
        favorite_genres: favoriteGenres,
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setSavingGenres(false);
      return;
    }

    setMessage("Anime preferences saved successfully!");
    setSavingGenres(false);
  }

  async function handleSave() {
    const trimmedName = editName.trim();

    if (!trimmedName) {
      setErrorMessage("Name cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const supabase = createClient();

    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: trimmedName,
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    const updatedName =
      data.user.user_metadata?.full_name || trimmedName;

    setName(updatedName);
    setEditName(updatedName);
    setIsEditing(false);
    setMessage("Profile updated successfully!");
    setSaving(false);
  }

  function handleCancel() {
    setEditName(name);
    setIsEditing(false);
    setMessage("");
    setErrorMessage("");
  }

  async function handleRemoveWallpaper(wallpaperId: number) {
    if (!userId) return;

    setRemovingWallpaper(wallpaperId);

    const supabase = createClient();

    const { error } = await supabase
      .from("favourite_wallpapers")
      .delete()
      .eq("user_id", userId)
      .eq("wallpaper_id", wallpaperId);

    if (error) {
      console.error("Remove wallpaper error:", error);
      setErrorMessage("Unable to remove this wallpaper. Please try again.");
      setRemovingWallpaper(null);
      return;
    }

    setFavoriteWallpapers((current) =>
      current.filter((item) => item.wallpaper_id !== wallpaperId)
    );

    setMessage("Wallpaper removed from your favourites!");
    setRemovingWallpaper(null);
  }

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center px-4">
        <div className="text-center">
          <Loader2 className="w-9 h-9 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-gray-400 text-sm sm:text-base">
            Loading your AnimeVerse profile...
          </p>
        </div>
      </main>
    );
  }

  const quickLinks = [
    {
      title: "My Favorites",
      description: "Your saved wallpapers",
      href: "/favorites",
      icon: Heart,
    },
    {
      title: "My Collections",
      description: "Organized wallpaper collections",
      href: "/collections",
      icon: FolderHeart,
    },
    {
      title: "My Watchlist",
      description: "Anime you want to watch",
      href: "/watchlist",
      icon: Bookmark,
    },
    {
      title: "Explore Anime",
      description: "Discover your next anime",
      href: "/explore",
      icon: Clapperboard,
    },
  ];

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#09090f] text-white px-4 sm:px-6 py-7 sm:py-12">
      <div className="max-w-6xl w-full mx-auto">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition"
        >
          ← Back to Home
        </Link>

        {/* Profile Hero */}
        <section className="relative overflow-hidden mt-6 sm:mt-8 rounded-2xl sm:rounded-3xl border border-purple-500/20 bg-gradient-to-br from-[#211333] via-[#171722] to-[#10101a] p-5 sm:p-10">
          <div className="absolute -top-24 -right-20 w-72 h-72 bg-purple-600/20 blur-3xl rounded-full pointer-events-none" />
          <div className="absolute -bottom-24 -left-20 w-64 h-64 bg-pink-600/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative flex flex-col md:flex-row md:items-center gap-6 sm:gap-7">
            <div className="relative shrink-0 mx-auto md:mx-0">
              {previewUrl || avatarUrl ? (
                <img
                  src={previewUrl || avatarUrl}
                  alt="Profile picture"
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-purple-400 shadow-xl shadow-purple-900/30"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-5xl font-bold border-4 border-purple-300/40 shadow-xl">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Choose profile picture"
                className="absolute bottom-1 right-1 p-3 rounded-full bg-purple-600 hover:bg-purple-500 border-4 border-[#211333] transition"
              >
                <Camera size={18} />
              </button>
            </div>

            <div className="flex-1 min-w-0 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/20 text-purple-300 text-xs font-semibold mb-3">
                <Sparkles size={14} />
                ANIMEVERSE MEMBER
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold break-words">
                {name}
              </h1>

              <p className="text-gray-300 mt-2 flex items-center justify-center md:justify-start gap-2 break-all text-xs sm:text-sm">
                <Mail size={15} className="shrink-0" />
                {email}
              </p>

              <div className="flex flex-col min-[380px]:flex-row flex-wrap justify-center md:justify-start gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    setMessage("");
                    setErrorMessage("");
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-xl text-sm font-semibold transition"
                >
                  <Edit3 size={16} />
                  Edit Profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 px-5 py-3 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                >
                  {loggingOut ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  {loggingOut ? "Logging Out..." : "Logout"}
                </button>
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center bg-black/20 border border-white/10 rounded-2xl p-5 min-w-36">
              <ShieldCheck size={30} className="text-purple-300 mb-2" />
              <span className="text-sm font-semibold">Your Account</span>
              <span className="text-xs text-gray-400 mt-1">Protected</span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {selectedFile && (
            <div className="relative mt-6 p-4 rounded-xl bg-black/30 border border-purple-400/20">
              <p className="text-sm text-gray-300 mb-3 break-all">
                Selected image: {selectedFile.name}
              </p>

              <div className="flex flex-col min-[380px]:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleAvatarUpload}
                  disabled={uploading}
                  className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-5 py-3 rounded-lg text-sm font-semibold"
                >
                  {uploading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  {uploading ? "Uploading..." : "Upload Picture"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl("");
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={uploading}
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 px-5 py-3 rounded-lg text-sm"
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-3">
                JPG, PNG or other image formats. Maximum size: 5 MB.
              </p>
            </div>
          )}
        </section>

        {/* Notifications */}
        {message && (
          <div className="mt-5 p-4 rounded-xl bg-green-900/20 border border-green-700/40 text-green-300 text-sm flex items-start gap-2 break-words">
            <Check size={18} className="shrink-0" />
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="mt-5 p-4 rounded-xl bg-red-900/20 border border-red-700/40 text-red-300 text-sm break-words">
            {errorMessage}
          </div>
        )}

        {/* Account Statistics */}
        <section className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-7">
          <div className="bg-[#171722] border border-gray-800 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-gray-400">Saved Wallpapers</p>
              <Heart className="text-pink-400 shrink-0" size={21} />
            </div>
            <p className="text-3xl font-bold mt-3">
              {favoriteWallpapers.length}
            </p>
            <p className="text-xs text-gray-500 mt-1">Your favourites</p>
          </div>

          <div className="bg-[#171722] border border-gray-800 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-gray-400">Favourite Genres</p>
              <Star className="text-yellow-400 shrink-0" size={21} />
            </div>
            <p className="text-3xl font-bold mt-3">
              {favoriteGenres.length}
            </p>
            <p className="text-xs text-gray-500 mt-1">Your anime interests</p>
          </div>

          <div className="bg-[#171722] border border-gray-800 rounded-2xl p-4 sm:p-5 min-[380px]:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-gray-400">Account Status</p>
              <ShieldCheck className="text-green-400 shrink-0" size={21} />
            </div>
            <p className="text-2xl font-bold mt-3 text-green-400">Active</p>
            <p className="text-xs text-gray-500 mt-1">Signed in to AnimeVerse</p>
          </div>
        </section>

        {/* Quick Navigation */}
        <section className="mt-9 sm:mt-12">
          <div className="mb-5">
            <p className="text-purple-400 text-xs font-bold tracking-[0.2em]">
              YOUR ANIMEVERSE
            </p>
            <h2 className="text-xl sm:text-2xl font-bold mt-2">Quick Access</h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Jump straight to your personal sections.
            </p>
          </div>

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group min-w-0 bg-[#171722] border border-gray-800 hover:border-purple-500/60 rounded-2xl p-4 sm:p-5 transition hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-500/15 text-purple-300 flex items-center justify-center">
                      <Icon size={21} />
                    </div>
                    <ArrowUpRight
                      size={18}
                      className="text-gray-500 group-hover:text-purple-300 transition"
                    />
                  </div>
                  <h3 className="font-bold mt-4 sm:mt-5 text-sm sm:text-base">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Edit Profile */}
        {isEditing && (
          <section className="mt-9 sm:mt-12 bg-[#171722] border border-purple-500/30 rounded-2xl p-5 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-300 shrink-0">
                <User size={20} />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold">Edit Your Profile</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Update your personal information.
                </p>
              </div>
            </div>

            <label className="block text-sm text-gray-300 mb-2">
              Full Name
            </label>

            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full min-w-0 bg-[#09090f] border border-gray-700 focus:border-purple-500 rounded-xl px-4 py-3 text-white outline-none transition"
              placeholder="Enter your full name"
            />

            <p className="text-xs text-gray-500 mt-2 break-all">
              Email: {email} (cannot be changed here)
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 inline-flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 rounded-xl py-3 font-semibold transition"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 inline-flex justify-center items-center gap-2 bg-white/10 hover:bg-white/15 rounded-xl py-3 font-semibold transition"
              >
                <X size={17} />
                Cancel
              </button>
            </div>
          </section>
        )}

        {/* Anime Preferences */}
        <section className="mt-9 sm:mt-12 bg-[#171722] border border-gray-800 rounded-2xl p-5 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-pink-500/10 text-pink-300 flex items-center justify-center shrink-0">
              <Sparkles size={22} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">Anime Preferences</h2>
              <p className="text-xs text-gray-400">
                Customize your favourite anime genres.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            {animeGenres.map((genre) => {
              const selected = favoriteGenres.includes(genre);

              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => {
                    setFavoriteGenres((previous) =>
                      previous.includes(genre)
                        ? previous.filter((item) => item !== genre)
                        : [...previous, genre]
                    );
                  }}
                  className={`rounded-full border px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition ${
                    selected
                      ? "bg-purple-600 border-purple-500 text-white"
                      : "bg-[#09090f] border-gray-700 text-gray-300 hover:border-purple-500"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
            <p className="text-sm text-gray-400">
              {favoriteGenres.length} genres selected
            </p>

            <button
              type="button"
              onClick={handleSaveGenres}
              disabled={savingGenres}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 rounded-xl px-6 py-3 font-semibold text-sm transition"
            >
              {savingGenres ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Check size={17} />
              )}
              {savingGenres ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </section>

        {/* Favourite Wallpapers */}
        <section className="mt-9 sm:mt-12 pb-8 sm:pb-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
            <div className="min-w-0">
              <p className="text-purple-400 text-xs font-bold tracking-[0.2em]">
                YOUR COLLECTION
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mt-2">
                <span className="text-pink-400">♥</span> My Favourite Wallpapers
              </h2>
              <p className="text-gray-400 text-xs sm:text-sm mt-1">
                All the wallpapers you have saved.
              </p>
            </div>

            <Link
              href="/favorites"
              className="text-sm text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 shrink-0"
            >
              View All <ArrowUpRight size={15} />
            </Link>
          </div>

          {loadingWallpapers ? (
            <div className="bg-[#171722] border border-gray-800 rounded-xl p-8 sm:p-10 text-center text-gray-400 text-sm">
              <Loader2 className="animate-spin mx-auto mb-3" />
              Loading your favourite wallpapers...
            </div>
          ) : favoriteWallpapers.length === 0 ? (
            <div className="bg-[#171722] border border-gray-800 rounded-2xl p-7 sm:p-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-300 flex items-center justify-center mx-auto mb-5">
                <ImageIcon size={30} />
              </div>
              <h3 className="text-lg font-bold mb-2">
                No Favourite Wallpapers Yet
              </h3>
              <p className="text-gray-400 text-sm mb-6 max-w-md mx-auto">
                Explore the wallpaper gallery and save your favourite anime
                backgrounds here.
              </p>

              <Link
                href="/wallpapers"
                className="inline-flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-xl font-semibold transition text-sm sm:text-base"
              >
                <ImageIcon size={17} />
                Explore Wallpapers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {favoriteWallpapers.map((wallpaper) => (
                <article
                  key={wallpaper.id}
                  className="min-w-0 bg-[#171722] border border-gray-800 rounded-2xl overflow-hidden group hover:border-purple-500/40 transition"
                >
                  <div className="relative h-64 sm:h-64 bg-[#09090f] overflow-hidden">
                    <img
                      src={wallpaper.wallpaper_image}
                      alt={wallpaper.wallpaper_title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveWallpaper(wallpaper.wallpaper_id)
                      }
                      disabled={
                        removingWallpaper === wallpaper.wallpaper_id
                      }
                      aria-label="Remove favourite wallpaper"
                      title="Remove from favourites"
                      className="absolute top-3 right-3 bg-black/70 hover:bg-red-600 text-white p-3 rounded-full transition disabled:opacity-50"
                    >
                      {removingWallpaper === wallpaper.wallpaper_id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Heart size={17} fill="currentColor" />
                      )}
                    </button>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-base sm:text-lg break-words">
                      {wallpaper.wallpaper_title}
                    </h3>

                    <p className="text-gray-400 text-xs sm:text-sm mt-1 break-words">
                      {wallpaper.anime_title}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveWallpaper(wallpaper.wallpaper_id)
                      }
                      disabled={
                        removingWallpaper === wallpaper.wallpaper_id
                      }
                      className="w-full mt-4 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white rounded-xl py-3 text-xs sm:text-sm font-semibold transition disabled:opacity-50"
                    >
                      {removingWallpaper === wallpaper.wallpaper_id
                        ? "Removing..."
                        : "Remove from Favourites"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-500">
          <p>AnimeVerse · Your Ultimate Anime Destination</p>
        </footer>
      </div>
    </main>
  );
}
