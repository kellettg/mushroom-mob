import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const failures = [];
const fail = (message) => failures.push(message);

const rss = readFileSync(join(dist, "rss.xml"), "utf8");
const items = rss.split("<item>").slice(1);
if (items.length !== 13) fail(`RSS has ${items.length} items, expected 13`);
for (const item of items) {
  const images = item.match(/<media:content /g) ?? [];
  const enclosures = item.match(/<enclosure /g) ?? [];
  if (images.length !== 1) fail(`RSS item does not have exactly one media:content (${images.length})`);
  if (enclosures.length !== 0) fail("RSS item has an enclosure as well as media:content");
  if (!item.includes("<title>") || !item.includes("<link>") || !item.includes("<description>")) {
    fail("RSS item is missing title, link, or description");
  }
}
if (!rss.includes('xmlns:media="http://search.yahoo.com/mrss/"')) {
  fail("RSS is missing the media namespace");
}

const redirects = readFileSync(join(dist, "_redirects"), "utf8");
const oldPaths = [
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-1",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-2",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-3",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-4",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-5",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-6",
  "/lions-mane-and-ngf-proven-in-humans-or-only-in-mice-7",
  "/the-family-shop",
  "/the-mushroom-mob-reading-list",
];
for (const oldPath of oldPaths) {
  if (!redirects.includes(`${oldPath} `)) fail(`Missing redirect for ${oldPath}`);
  if (!redirects.includes("301")) fail("Redirects are not 301s");
}

const sitemapFiles = readdirSync(dist).filter((name) => name.startsWith("sitemap"));
if (sitemapFiles.length === 0) fail("No sitemap file");
const sitemap = sitemapFiles.map((name) => readFileSync(join(dist, name), "utf8")).join("\n");
for (const slug of [
  "/journal/what-the-human-trials-show-about-lions-mane-and-the-brain",
  "/journal/can-psilocybin-reopen-a-learning-window",
  "/journal/mind-expanding-mushrooms-and-depression-what-the-trials-show",
  "/offerings",
  "/reading-list",
  "/about",
]) {
  if (!sitemap.includes(slug)) fail(`Sitemap missing ${slug}`);
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else if (name.endsWith(".html")) found.push(path);
  }
  return found;
}

const pages = walk(dist);
const home = readFileSync(join(dist, "index.html"), "utf8");
for (const needle of [
  'rel="alternate" type="application/rss+xml"',
  'name="description"',
  'property="og:image"',
  'name="twitter:image"',
  "https://mushroom-mob.kit.com/8a7e041e90",
  "Jens Heidler",
  "https://www.youtube.com/channel/UCIZpKZH73Xr8udmjGmzp_IA",
  "We earn a commission on some links, at no cost to you. For educational purposes only, not medical advice.",
]) {
  if (!home.includes(needle)) fail(`Homepage missing ${needle}`);
}

const article = pages.find((path) => path.includes("what-the-human-trials-show"));
if (!article) fail("Lion's mane article was not built");
else {
  const html = readFileSync(article, "utf8");
  if (!html.includes("property=\"og:image\"")) fail("Article missing og:image");
  if (html.includes("/images/logo.jpg") && html.includes('property="og:image" content="https://mushroommob.org/images/logo.jpg"')) {
    fail("Article Open Graph image is the logo");
  }
  if (!html.includes("GREGORY61469")) fail("Lion's mane article lost the Real Mushrooms link");
  if (!html.includes("https://freshcap.com/products/lions-mane-capsules")) {
    fail("Lion's mane article lost the FreshCap capsule link");
  }
  if (html.includes("rfsn=")) fail("Lion's mane article still has a FreshCap affiliate code");
  if (!html.includes("tag=mushroommob-20")) fail("Lion's mane article lost the Amazon tag");
}

const allHtml = pages.map((path) => readFileSync(path, "utf8")).join("\n");
if (allHtml.includes("mushroommob0c-20")) fail("Retired Amazon tag mushroommob0c-20 is present");
if (allHtml.includes("rfsn=")) fail("Retired FreshCap affiliate code rfsn is present");
if (allHtml.includes("if-cdn.com")) fail("Gamma iframe proxy was copied into the site");
if (allHtml.includes("shop.realmushrooms.com")) fail("Retired Real Mushrooms ref link is present");
if (!allHtml.includes("soulcybin.org/mage")) fail("SoulCybin link missing");
if (!readFileSync(join(dist, "admin/index.html"), "utf8").includes("sveltia-cms.js")) {
  fail("Admin page is missing");
}
if (!readFileSync(join(dist, "admin/config.yml"), "utf8").includes("name: github")) {
  fail("CMS config is missing the GitHub backend");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Checked ${pages.length} pages, ${items.length} RSS items, ${oldPaths.length} redirects.`);
