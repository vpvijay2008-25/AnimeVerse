
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";

export const metadata: Metadata = {
  metadataBase: new URL("https://animeverse-gamma-peach.vercel.app"),
  title: {
    default: "AnimeVerse | Your Ultimate Anime Destination",
    template: "%s | AnimeVerse",
  },
  applicationName: "AnimeVerse",
  description:
    "Explore anime wallpapers, trending anime, characters, reviews, recommendations and the latest anime news on AnimeVerse.",
  keywords: [
    "AnimeVerse",
    "anime wallpapers",
    "anime news",
    "anime characters",
    "anime reviews",
    "anime recommendations",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
