
import { NextResponse } from "next/server";

const ANILIST_URL = "https://graphql.anilist.co";

const ANIME_DETAILS_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title {
        romaji
        english
        native
      }
      coverImage {
        large
        extraLarge
      }
      bannerImage
      description(asHtml: false)
      genres
      averageScore
      episodes
      format
      seasonYear
      status
      siteUrl
      studios {
        nodes {
          name
        }
      }
    }
  }
`;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const animeId = Number(id);

    if (!Number.isInteger(animeId) || animeId <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid anime ID." },
        { status: 400 }
      );
    }

    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: ANIME_DETAILS_QUERY,
        variables: { id: animeId },
      }),
    });

    if (!response.ok) {
      throw new Error("AniList request failed");
    }

    const result = await response.json();

    if (result.errors) {
      throw new Error("AniList returned an API error");
    }

    const anime = result.data.Media;

    if (!anime) {
      return NextResponse.json(
        { success: false, message: "Anime not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      anime,
    });
  } catch (error) {
    console.error("Anime details API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load anime details.",
      },
      { status: 500 }
    );
  }
}
