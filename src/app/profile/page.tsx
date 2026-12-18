
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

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

  // Favourite wallpaper states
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

      // Load this user's favourite wallpapers.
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

  // Remove a wallpaper from the user's favourites.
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
      <main className="min-h-screen bg-[#09090f] text-white flex items-center justify-center">
        Loading your profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="text-purple-400 hover:text-purple-300 text-sm"
        >
          ← Back to Home
        </Link>

        <div className="mt-10 bg-[#171722] border border-gray-800 rounded-2xl p-8">
          <div className="text-center mb-8">
            {previewUrl || avatarUrl ? (
              <img
                src={previewUrl || avatarUrl}
                alt="Profile picture"
                className="w-28 h-28 mx-auto rounded-full object-cover border-4 border-purple-500 mb-4"
              />
            ) : (
              <div className="w-28 h-28 mx-auto rounded-full bg-purple-600 flex items-center justify-center text-4xl font-bold mb-4">
                {name.charAt(0).toUpperCase()}
              </div>
            )}

            <h1 className="text-3xl font-bold">My Profile</h1>

            <p className="text-gray-400 mt-2">
              Welcome to your AnimeVerse account!
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 bg-gray-700 hover:bg-gray-600 px-5 py-2 rounded-lg text-sm font-semibold transition"
            >
              Choose Profile Picture
            </button>

            {selectedFile && (
              <div className="mt-4">
                <p className="text-sm text-gray-400 mb-3">
                  Selected: {selectedFile.name}
                </p>

                <button
                  onClick={handleAvatarUpload}
                  disabled={uploading}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 px-6 py-2 rounded-lg font-semibold transition"
                >
                  {uploading ? "Uploading..." : "Upload Picture"}
                </button>
              </div>
            )}
          </div>

          {message && (
            <div className="mb-5 p-3 rounded-lg bg-green-900/30 border border-green-700 text-green-300 text-center">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-red-900/30 border border-red-700 text-red-300 text-center">
              {errorMessage}
            </div>
          )}

          <div className="space-y-5">
            <div className="bg-[#09090f] p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-3">Full Name</p>

              {isEditing ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#171722] border border-purple-500 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter your full name"
                />
              ) : (
                <p className="font-semibold text-lg">{name}</p>
              )}
            </div>

            <div className="bg-[#09090f] p-5 rounded-xl border border-gray-800">
              <p className="text-sm text-gray-400 mb-2">
                Email Address
              </p>

              <p className="font-semibold text-lg break-all">
                {email}
              </p>

              <p className="text-xs text-gray-500 mt-2">
                Email address cannot be changed here.
              </p>
            </div>

            <div className="bg-[#09090f] p-5 rounded-xl border border-gray-800">
              <h2 className="text-xl font-bold mb-2">
                Anime Preferences
              </h2>

              <p className="text-sm text-gray-400 mb-5">
                Select your favourite anime genres.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {animeGenres.map((genre) => (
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
                    className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                      favoriteGenres.includes(genre)
                        ? "bg-purple-600 border-purple-500 text-white"
                        : "bg-[#171722] border-gray-700 text-gray-300 hover:border-purple-500"
                    }`}
                  >
                    {favoriteGenres.includes(genre) ? "✓ " : ""}
                    {genre}
                  </button>
                ))}
              </div>

              <p className="text-gray-400 text-sm mt-4">
                Selected: {favoriteGenres.length} genres
              </p>

              <button
                onClick={handleSaveGenres}
                disabled={savingGenres}
                className="w-full mt-5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
              >
                {savingGenres ? "Saving..." : "Save Preferences"}
              </button>
            </div>
          </div>

          {isEditing ? (
            <div className="flex gap-4 mt-8">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={handleCancel}
                disabled={saving}
                className="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsEditing(true);
                setMessage("");
                setErrorMessage("");
              }}
              className="w-full mt-8 bg-purple-600 hover:bg-purple-700 rounded-lg py-3 font-semibold transition"
            >
              Edit Profile
            </button>
          )}

          <button
            onClick={handleLogout}
            disabled={loggingOut || saving || uploading}
            className="w-full mt-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg py-3 font-semibold transition"
          >
            {loggingOut ? "Logging Out..." : "Logout"}
          </button>
        </div>

        {/* Favourite Wallpapers Section */}
        <section className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <p className="text-purple-400 text-sm font-semibold tracking-widest">
                YOUR COLLECTION
              </p>
              <h2 className="text-2xl font-bold mt-2">
                ♥ My Favourite Wallpapers
              </h2>
            </div>

            <span className="text-gray-400 text-sm">
              {favoriteWallpapers.length} Saved Wallpapers
            </span>
          </div>

          {loadingWallpapers ? (
            <div className="bg-[#171722] border border-gray-800 rounded-xl p-10 text-center text-gray-400">
              Loading your favourite wallpapers...
            </div>
          ) : favoriteWallpapers.length === 0 ? (
            <div className="bg-[#171722] border border-gray-800 rounded-xl p-10 text-center">
              <p className="text-4xl mb-4">♡</p>
              <h3 className="text-lg font-bold mb-2">
                No Favourite Wallpapers Yet
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                Explore the wallpaper gallery and save your favourite anime
                backgrounds here.
              </p>

              <Link
                href="/wallpapers"
                className="inline-block bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition"
              >
                Explore Wallpapers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {favoriteWallpapers.map((wallpaper) => (
                <article
                  key={wallpaper.id}
                  className="bg-[#171722] border border-gray-800 rounded-xl overflow-hidden group"
                >
                  <div className="relative h-64 bg-[#09090f]">
                    <img
                      src={wallpaper.wallpaper_image}
                      alt={wallpaper.wallpaper_title}
                      className="w-full h-full object-cover"
                    />

                    <button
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
                      {removingWallpaper === wallpaper.wallpaper_id
                        ? "..."
                        : "♥"}
                    </button>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-lg">
                      {wallpaper.wallpaper_title}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                      {wallpaper.anime_title}
                    </p>

                    <button
                      onClick={() =>
                        handleRemoveWallpaper(wallpaper.wallpaper_id)
                      }
                      disabled={
                        removingWallpaper === wallpaper.wallpaper_id
                      }
                      className="w-full mt-4 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white rounded-lg py-2 text-sm font-semibold transition disabled:opacity-50"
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
      </div>
    </main>
  );
}
