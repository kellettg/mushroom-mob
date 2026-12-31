import type { APIContext } from "astro";
import { getCollection, getEntry } from "astro:content";
import { sortArticles } from "../lib/content";
import { absoluteUrl, site } from "../site";
import { topics, topicHref } from "../lib/topics";

function link(name: string, href: string, note: string) {
  const url = absoluteUrl(href);
  return `- [${name}](${url}): ${note.replace(/\s+/g, " ").trim()}`;
}

export async function GET(context: APIContext) {
  if (!context.site) throw new Error("Set site in astro.config.mjs");
  const articles = sortArticles(await getCollection("articles"));
  const about = await getEntry("pages", "about");
  const offerings = await getEntry("pages", "offerings");
  const reading = await getEntry("pages", "reading-list");
  const privacy = await getEntry("pages", "privacy");

  const lines = [
    `# ${site.name}`,
    "",
    "> A journal about mushrooms for the curious. Human studies, growing, foraging, kitchen recipes, and book notes. For education. Nothing here is medical advice.",
    "",
    "The pages are static HTML and can be read without running JavaScript. New articles are also listed in the RSS feed.",
    "",
    "## Topics",
    "",
    ...topics.map((topic) => link(topic.name, topicHref(topic.slug), topic.description)),
    "",
    "## Journal",
    "",
    link(
      "All articles",
      "/journal/",
      "Human trials, kitchen experiments and a closer look at what's popping up.",
    ),
    ...articles.map((article) =>
      link(article.data.title, `/journal/${article.id}/`, article.data.description),
    ),
    "",
    "## Also on the site",
    "",
    link("Offerings", "/offerings/", offerings?.data.description ?? ""),
    link("Reading list", "/reading-list/", reading?.data.description ?? ""),
    link("About", "/about/", about?.data.description ?? ""),
    link("Privacy Policy", "/privacy/", privacy?.data.description ?? ""),
    link("RSS", "/rss.xml", "New journal articles, newest first."),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
