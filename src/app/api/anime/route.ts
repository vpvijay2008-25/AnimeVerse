
import { NextResponse, connection } from "next/server";




const ANILIST_URL = "https://graphql.anilist.co";

const ANIME_QUERY = `
  query {
    Page(page: 1, perPage: 24) {
      media(
        type: ANIME
        sort: POPULARITY_DESC
        isAdult: false
      ) {
        id
        title {
          romaji
          english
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
      }
    }
  }
`;

export async function GET() {
  await connection();

  try {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: ANIME_QUERY,
      }),
      
    });

    if (!response.ok) {
      throw new Error("AniList API request failed");
    }

    const result = await response.json();

    if (result.errors) {
      throw new Error("AniList returned an API error");
    }

    const anime = result.data.Page.media;

    return NextResponse.json({
      success: true,
      total: anime.length,
      anime,
    });
  } catch (error) {
    console.error("Anime API error:", error);

    return NextResponse.json(
      {
        success: false,
        anime: [],
        message: "Unable to load anime information.",
      },
      { status: 500 }
    );
  }
}
