
import Parser from "rss-parser";

const parser = new Parser();



const NEWS_FEEDS = [
  {
    name: "Crunchyroll News",
    url: "https://cr-news-api-service.prd.crunchyrollsvc.com/v1/en-US/rss",
  },
  {
    name: "Anime News Network",
    url: "https://www.animenewsnetwork.com/news/rss.xml?ann-edition=us",
  },
];

export async function GET() {
  try {
    const results = await Promise.allSettled(
      NEWS_FEEDS.map(async (feed) => {
        const response = await fetch(feed.url, {
          next: { revalidate: 900 },
        });

        if (!response.ok) {
          throw new Error(`Could not load ${feed.name}`);
        }

        const xml = await response.text();
        const parsedFeed = await parser.parseString(xml);

        return parsedFeed.items.map((item) => {
          const imageMatch = item.content?.match(
            /<img[^>]+src=["']([^"']+)["']/i
          );

          return {
            id: item.guid || item.link || item.title,
            title: item.title || "Untitled article",
            description:
              item.contentSnippet || item.summary || "Read the original article for details.",
            link: item.link || "",
            date: item.isoDate || item.pubDate || "",
            image:
              item.enclosure?.url ||
              imageMatch?.[1] ||
              "",
            source: feed.name,
          };
        });
      })
    );

    const articles = results
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value)
      .sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );

    return Response.json({
      success: true,
      articles,
    });
  } catch (error) {
    console.error("Anime news API error:", error);

    return Response.json(
      {
        success: false,
        articles: [],
        message: "Unable to load anime news right now.",
      },
      { status: 500 }
    );
  }
}
