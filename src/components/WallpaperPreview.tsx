
"use client";

import { X, Download } from "lucide-react";
import type { Wallpaper } from "@/data/wallpapers";

interface WallpaperPreviewProps {
  wallpaper: Wallpaper;
  onClose: () => void;
}

export default function WallpaperPreview({
  wallpaper,
  onClose,
}: WallpaperPreviewProps) {
  return (
    <div
      onClick={onClose}
      role="presentation"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(5, 5, 15, 0.92)",
        backdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${wallpaper.title} preview`}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "850px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#151322",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "18px",
          padding: "18px",
          color: "white",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close preview"
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            zIndex: 2,
            background: "rgba(0,0,0,0.75)",
            color: "white",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          <X size={21} />
        </button>

        <img
          src={wallpaper.image}
          alt={`${wallpaper.anime} - ${wallpaper.character}`}
          style={{
            display: "block",
            width: "100%",
            maxHeight: "65vh",
            objectFit: "contain",
            borderRadius: "12px",
            background: "#080812",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            paddingTop: "18px",
          }}
        >
          <div>
            <h2 style={{ fontSize: "22px", fontWeight: 700 }}>
              {wallpaper.title}
            </h2>

            <p style={{ color: "#b7b3c8", marginTop: "5px" }}>
              {wallpaper.anime} · {wallpaper.character}
            </p>

            <p style={{ color: "#9690aa", fontSize: "13px", marginTop: "5px" }}>
              {wallpaper.resolution} · {wallpaper.category}
            </p>
          </div>

          <a
            href={wallpaper.image}
            download={`${wallpaper.title.replace(/\s+/g, "-")}.jpg`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 18px",
              borderRadius: "10px",
              background: "#8b5cf6",
              color: "white",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            <Download size={18} />
            Download
          </a>
        </div>
      </div>
    </div>
  );
}
