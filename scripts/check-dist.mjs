import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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
  "/merch",
  "/reading-list",
  "/about",
]) {
  if (!sitemap.includes(slug)) fail(`Sitemap missing ${slug}`);
}
if (sitemap.includes("/thanks")) fail("Sitemap includes /thanks");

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
  "Get the Mushroom Evidence Cheat Sheet",
  "Jens Heidler",
  "https://www.youtube.com/channel/UCIZpKZH73Xr8udmjGmzp_IA",
  "We earn a commission on some links, at no cost to you. For educational purposes only, not medical advice.",
]) {
  if (!home.includes(needle)) fail(`Homepage missing ${needle}`);
}

const newsletterSource = readFileSync("src/config/newsletter.ts", "utf8");
const action = newsletterSource.match(/export const newsletterAction = "([^"]+)"/)?.[1];
if (!action) fail("newsletterAction constant is missing from src/config/newsletter.ts");
const signupOpen = /^https:\/\/app\.kit\.com\/forms\/\d+\/subscriptions$/.test(action ?? "");
const privacy = "One note a month. Unsubscribe anytime. We never sell your email.";
if (home.includes("mushroom-mob.kit.com")) fail("Homepage still links the old Kit landing page");
if (!home.includes(privacy)) fail("Homepage missing the privacy line");
if (!home.includes('type="email"')) fail("Homepage email field is missing type=email");
if (!home.includes('name="email_address"')) fail("Homepage form is missing email_address");
if (!home.includes('for="newsletter-email"')) fail("Homepage email field is missing its label");
if (!home.includes('href="/#newsletter"')) fail("Footer is missing the cheat sheet link");
const linkLabels = (className) => {
  const block = home.match(new RegExp(`<nav class="${className}"[\\s\\S]*?<\\/nav>`));
  if (!block) return [];
  return [...block[0].matchAll(/<a\b[^>]*>([^<]*)<\/a>/g)].map((match) => match[1].trim());
};
const headerLabels = linkLabels("nav");
const footerLabels = linkLabels("footer-nav");
if (headerLabels.length === 0) fail("Header nav is missing");
if (headerLabels.join("|") !== footerLabels.join("|")) {
  fail(`Footer nav [${footerLabels.join(", ")}] does not match header [${headerLabels.join(", ")}]`);
}
if (footerLabels.includes("Free cheat sheet")) {
  fail("Cheat sheet link is in the main footer nav instead of the secondary row");
}
if (!headerLabels.includes("Merch")) fail("Header nav is missing Merch");
if (signupOpen) {
  if (!home.includes(`action="${action}"`)) fail("Homepage form is missing the Kit action");
  if (!home.includes('method="post"')) fail("Homepage form should POST");
  if (home.includes("Signup opens soon")) fail("Live form still says Signup opens soon");
} else {
  if (!home.includes("Signup opens soon")) fail("Placeholder form should say Signup opens soon");
  if (action && home.includes(action)) fail("Placeholder Kit action was rendered");
  if (!home.includes("disabled")) fail("Placeholder form should be disabled");
}

const merch = pages.find((path) => path.endsWith("/merch/index.html") || path.endsWith("/merch.html"));
if (!merch) fail("Merch page was not built");
else {
  const html = readFileSync(merch, "utf8");
  const text = html.replace(/\s+/g, " ");
  const shopSource = readFileSync("src/config/shop.ts", "utf8");
  const shopUrl = shopSource.match(/export const shopUrl = "([^"]*)"/)?.[1];
  if (shopUrl === undefined) fail("shopUrl constant is missing from src/config/shop.ts");
  const shopOpen = /^https:\/\/\S+$/.test(shopUrl ?? "");
  if (!html.includes("Mushroom Mobster")) fail("Merch page missing the product wording");
  if (!html.includes("How it's made")) fail("Merch page missing the making note");
  if (!html.includes("Stanley/Stella")) fail("Merch page missing the blank brands");
  if (html.includes("—")) fail("Merch page contains an em dash");
  if (html.includes("garment photos will follow")) fail("Merch page still promises future garment photos");
  if (html.includes("tees, and hoodies are embroidered")) {
    fail("Merch page still says tees and hoodies are embroidered");
  }
  if (html.includes("The same embroidery")) fail("Merch page still says the tee and hoodie are embroidered");
  if (!text.includes("The tee and hoodie are printed with the same artwork.")) {
    fail("Merch page missing the printed tee and hoodie wording");
  }
  if (!text.includes("Products and colors")) fail("Merch page missing the products and colors heading");
  if (!text.includes("Every picture here is a mockup from our Fourthwall store. The trucker hat, beanie, and vintage dad hat are coming soon.")) {
    fail("Merch page missing the Fourthwall mockup note");
  }
  if (text.includes("color previews")) fail("Merch page still has the drawn color preview note");
  if (html.includes("/merch/garment-")) fail("Merch page still uses the drawn garment images");
  if (/>Colors<\/h2>/.test(html)) fail("Merch page still has the old Colors heading");
  for (const line of [
    "An embroidered dad hat, with the artwork on the front.",
    "A tee printed with the same artwork.",
    "A hoodie printed with the same artwork.",
    "An embroidered Richardson trucker hat with a mesh back.",
    "An embroidered cuffed beanie.",
    "An embroidered vintage wash dad hat.",
    "$32",
    "Heather Grey/White",
    "Heather Grey / Black",
    "Black / Charcoal",
    "India Ink Grey",
    "Charcoal Grey",
  ]) {
    if (!text.includes(line)) fail(`Merch page missing ${line}`);
  }
  const soonLabels = html.match(/Coming soon/g) ?? [];
  if (soonLabels.length !== 3) fail(`Expected 3 Coming soon labels, found ${soonLabels.length}`);
  const mockups = [
    "fw-dad-hat-black.jpg",
    "fw-dad-hat-pacific.jpg",
    "fw-dad-hat-jungle.jpg",
    "fw-tee-black.jpg",
    "fw-tee-french-navy.jpg",
    "fw-tee-anthracite.jpg",
    "fw-hoodie-black.jpg",
    "fw-hoodie-french-navy.jpg",
    "fw-hoodie-india-ink-grey.jpg",
    "fw-trucker-hat-black.jpg",
    "fw-trucker-hat-black-charcoal.jpg",
    "fw-trucker-hat-heather-grey-white.jpg",
    "fw-trucker-hat-heather-grey-black.jpg",
    "fw-beanie-dark-black.jpg",
    "fw-beanie-dark-dark-grey.jpg",
    "fw-beanie-dark-navy.jpg",
    "fw-beanie-light-heather-grey.jpg",
    "fw-beanie-light-white.jpg",
    "fw-vintage-dad-hat-dark-black.jpg",
    "fw-vintage-dad-hat-dark-navy.jpg",
    "fw-vintage-dad-hat-dark-charcoal-grey.jpg",
    "fw-vintage-dad-hat-light-pink.jpg",
  ];
  for (const file of mockups) {
    const src = `/merch/fw/${file}`;
    if (!html.includes(`src="${src}"`)) fail(`Merch page missing ${src}`);
    if (!existsSync(join(dist, src))) fail(`Missing built file ${src}`);
  }
  if (existsSync(join(dist, "merch/garment-dad-hat-black.png"))) {
    fail("Drawn garment image was still copied into the build");
  }
  const lazyMockups = html.match(/src="\/merch\/fw\/[^"]+"[^>]*loading="lazy"/g) ?? [];
  if (lazyMockups.length !== mockups.length) {
    fail(`Expected ${mockups.length} lazy mockups, found ${lazyMockups.length}`);
  }
  if (/<a\b[^>]*>\s*<img\b[^>]*src="\/merch\/fw\/fw-(?:trucker-hat|beanie-|vintage-dad-hat)/.test(html)) {
    fail("Coming soon product photos should not be links");
  }
  if (/<a\b[^>]*>\s*(?:Trucker hat|Beanie|Vintage dad hat)\s*<\/a>/.test(html)) {
    fail("Coming soon product names should not be links");
  }
  if (shopOpen) {
    if (!html.includes("Visit the shop")) fail("Open shop should say Visit the shop");
    if (!html.includes(`href="${shopUrl}"`)) fail("Merch page is missing the shop link");
    if (!text.includes("See every product with our logo in the Fourthwall store")) {
      fail("Merch page missing the full store link");
    }
    if (html.includes("Shop opens soon")) fail("Live shop still says Shop opens soon");
  } else {
    if (!/disabled[^>]*>\s*Shop opens soon/.test(html)) {
      fail("Empty shop URL should render a disabled Shop opens soon button");
    }
    if (html.includes("Visit the shop")) fail("Closed shop should not say Visit the shop");
    if (shopUrl && html.includes(`href="${shopUrl}"`)) fail("Empty shop URL was rendered as a link");
  }
}

const thanks = pages.find(
  (path) => path.endsWith("/thanks/index.html") || path.endsWith("/thanks.html"),
);
if (!thanks) fail("Thanks page was not built");
else {
  const html = readFileSync(thanks, "utf8");
  if (!html.includes('name="robots" content="noindex"')) fail("Thanks page is missing noindex");
  if (!html.includes("Check your inbox to confirm")) fail("Thanks page missing headline");
  if (!html.includes("/downloads/mushroom-evidence-cheat-sheet.pdf")) {
    fail("Thanks page missing cheat sheet link");
  }
  if (!html.includes("/downloads/first-home-grow-checklist.pdf")) {
    fail("Thanks page missing checklist link");
  }
  if (html.includes("<form")) fail("Thanks page should not include a signup form");
}

for (const file of [
  "downloads/mushroom-evidence-cheat-sheet.pdf",
  "downloads/first-home-grow-checklist.pdf",
]) {
  if (!existsSync(join(dist, file))) fail(`Missing ${file}`);
}

const cheatSheetArticle = pages.find((path) => path.includes("what-the-human-trials-show"));
if (cheatSheetArticle) {
  const html = readFileSync(cheatSheetArticle, "utf8");
  const forms = html.match(/<form\b/g) ?? [];
  if (forms.length !== 1) fail(`Article has ${forms.length} signup forms, expected 1`);
  if (!html.includes("Curious how strong the evidence is?")) {
    fail("Article is missing the cheat sheet signup");
  }
  if (!html.includes("rating 8 popular mushrooms on the evidence from human studies")) {
    fail("Article signup is missing the cheat sheet blurb");
  }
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
