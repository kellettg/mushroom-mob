import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/** Mark paid links and give other external links a safe rel. */
function linkRels() {
  const affiliate =
    /amazon\.com|realmushrooms\.com|soulcybin\.org|mushroomgrowkitco\.com|tag=mushroommob|snowball=|rfsn=/i;
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "element" && node.tagName === "a") {
      const href = String(node.properties?.href ?? "");
      if (affiliate.test(href)) {
        node.properties.rel = "sponsored noopener noreferrer";
      } else if (/^https?:/i.test(href)) {
        node.properties.rel = "noopener noreferrer";
      }
    }
    for (const child of node.children ?? []) walk(child);
  };
  return (tree) => walk(tree);
}

export default defineConfig({
  site: "https://mushroommob.org",
  trailingSlash: "never",
  integrations: [
    sitemap({
      filter: (page) => !/\/thanks\/?$/.test(page) && !page.endsWith("/llms.txt"),
    }),
  ],
  markdown: {
    rehypePlugins: [linkRels],
  },
});
