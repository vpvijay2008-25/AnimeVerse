
import Parser from "rss-parser";

const parser = new Parser({
  customFields: {
    item: [
      ["media:content", "media:content", { keepArray: true }],
      ["media:thumbnail", "media:thumbnail", { keepArray: true }],
      ["content:encoded", "content:encoded"],
    ],
  },
});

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

function getMediaUrl(media: any): string {
  if (!media) return "";

  if (Array.isArray(media)) {
    for (const item of media) {
      const url = getMediaUrl(item);
      if (url) return url;
    }
    return "";
  }

  if (typeof media === "string") return media;

  return (
    media.$?.url ||
    media.url ||
    media.$?.href ||
    ""
  );
}

function extractImage(item: any): string {
  const html =
    item["content:encoded"] ||
    item.content ||
    item.summary ||
    item.description ||
    "";

  const imageMatch = html.match(
    /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i
  );

  return (
    item.enclosure?.url ||
    getMediaUrl(item["media:content"]) ||
    getMediaUrl(item["media:thumbnail"]) ||
    imageMatch?.[1] ||
    ""
  );
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      NEWS_FEEDS.map(async (feed) => {
        const response = await fetch(feed.url, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Could not load ${feed.name}`);
        }

        const xml = await response.text();
        const parsedFeed = await parser.parseString(xml);

        return parsedFeed.items.map((item) => ({
          id: item.guid || item.link || item.title,
          title: item.title || "Untitled article",
          description:
            item.contentSnippet ||
            item.summary ||
            "Read the original article for details.",
          link: item.link || "",
          date: item.isoDate || item.pubDate || "",
          image: extractImage(item),
          source: feed.name,
        }));
      })
    );

    const articles = results
      .filter(
        (result): result is PromiseFulfilledResult<any[]> =>
          result.status === "fulfilled"
      )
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
