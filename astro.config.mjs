import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/** Mark paid links and give other external links a safe rel. */
function linkRels() {
  const affiliate =
    /amazon\.com|realmushrooms\.com|soulcybin\.org|mushroomgrowkitco\.com|northspore\.sjv\.io|tag=mushroommob|snowball=|rfsn=/i;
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

/** Below-the-fold markdown images load lazily. The first image stays eager. */
function lazyMarkdownImages() {
  const walk = (node, state) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "element" && node.tagName === "img") {
      node.properties = node.properties ?? {};
      node.properties.decoding = "async";
      if (state.seen === 0) {
        node.properties.fetchpriority = "high";
      } else {
        node.properties.loading = "lazy";
      }
      state.seen += 1;
    }
    for (const child of node.children ?? []) walk(child, state);
  };
  return (tree) => walk(tree, { seen: 0 });
}

export default defineConfig({
  site: "https://mushroommob.org",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !/\/thanks\/?$/.test(page) && !page.endsWith("/llms.txt"),
    }),
  ],
  markdown: {
    rehypePlugins: [linkRels, lazyMarkdownImages],
  },
});
