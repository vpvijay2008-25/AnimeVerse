
"use client";

import { Heart, Eye, Download } from "lucide-react";
import type { Wallpaper } from "@/data/wallpapers";

interface WallpaperCardProps {
  wallpaper: Wallpaper;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onPreview: (wallpaper: Wallpaper) => void;
  onDownload: (wallpaper: Wallpaper) => void;
}

export default function WallpaperCard({
  wallpaper,
  isFavorite,
  onToggleFavorite,
  onPreview,
  onDownload,
}: WallpaperCardProps) {
  return (
    <div className="gallery-card">
      <div className="gallery-card-image">
        <img
          src={wallpaper.image}
          alt={`${wallpaper.anime} wallpaper`}
          className="wallpaper-image"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            console.error("Image not found:", wallpaper.image);
          }}
        />

        <div className="gallery-card-actions">
          <button
            onClick={() => onToggleFavorite(String(wallpaper.id))}
            aria-label="Toggle favorite"
          >
            <Heart
              fill={isFavorite ? "currentColor" : "none"}
            />
          </button>

          <button
            onClick={() => onPreview(wallpaper)}
            aria-label="Preview wallpaper"
          >
            <Eye />
          </button>

          <button
            onClick={() => onDownload(wallpaper)}
            aria-label="Download wallpaper"
          >
            <Download />
          </button>
        </div>
      </div>

      <div className="gallery-card-info">
        <h3>{wallpaper.title}</h3>
        <p>{wallpaper.anime}</p>
        <span>{wallpaper.resolution}</span>
      </div>
    </div>
  );
}
