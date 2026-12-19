
import { NextResponse, connection } from "next/server";


const ANILIST_URL = "https://graphql.anilist.co";

const CHARACTER_QUERY = `
  query {
    Page(page: 1, perPage: 24) {
      characters(sort: FAVOURITES_DESC) {
        id
        name {
          full
          native
        }
        image {
          large
        }
        description(asHtml: false)
        favourites
        siteUrl
        media(sort: POPULARITY_DESC, type: ANIME) {
          nodes {
            id
            title {
              english
              romaji
            }
            coverImage {
              large
            }
          }
        }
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
        query: CHARACTER_QUERY,
      }),
    });

    if (!response.ok) {
      throw new Error("AniList character request failed.");
    }

    const result = await response.json();

    if (result.errors) {
      throw new Error("AniList returned a character API error.");
    }

    const characters = result.data.Page.characters.map(
      (character: any) => ({
        id: character.id,
        name: character.name.full || "Unknown Character",
        nativeName: character.name.native || "",
        image: character.image.large || "",
        description: character.description || "",
        favourites: character.favourites || 0,
        siteUrl: character.siteUrl || "",
        anime: character.media.nodes.map((item: any) => ({
          id: item.id,
          title:
            item.title.english ||
            item.title.romaji ||
            "Unknown Anime",
          image: item.coverImage.large || "",
        })),
      })
    );

    return NextResponse.json({
      success: true,
      total: characters.length,
      characters,
    });
  } catch (error) {
    console.error("Character API error:", error);

    return NextResponse.json(
      {
        success: false,
        characters: [],
        message: "Unable to load anime characters right now.",
      },
      { status: 500 }
    );
  }
}
