import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { sortArticles } from "../lib/content";
import { imageSize } from "../lib/image-size";
import { site } from "../site";

export async function GET(context: APIContext) {
  if (!context.site) throw new Error("Set site in astro.config.mjs");
  const articles = sortArticles(await getCollection("articles")).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

  return rss({
    title: site.name,
    description: site.tagline,
    site: context.site,
    xmlns: {
      media: "http://search.yahoo.com/mrss/",
    },
    customData: "<language>en-us</language>",
    items: articles.map((article) => {
      const imagePath = article.data.pinImage ?? article.data.hero;
      const size = imageSize(imagePath);
      const url = new URL(imagePath, context.site).href;
      const type = imagePath.endsWith(".png") ? "image/png" : "image/jpeg";
      const dimensions = size ? ` width="${size.width}" height="${size.height}"` : "";
      return {
        title: article.data.title,
        link: `/journal/${article.id}/`,
        pubDate: article.data.date,
        description: article.data.description,
        customData: `<media:content url="${url}" medium="image" type="${type}"${dimensions} />`,
      };
    }),
  });
}
