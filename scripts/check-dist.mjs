import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const failures = [];
const fail = (message) => failures.push(message);

const rss = readFileSync(join(dist, "rss.xml"), "utf8");
const items = rss.split("<item>").slice(1);
if (items.length !== 23) fail(`RSS has ${items.length} items, expected 23`);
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

const shopSource = readFileSync("src/config/shop.ts", "utf8");
const shopUrl = shopSource.match(/export const shopUrl = "([^"]*)"/)?.[1];
if (shopUrl !== "https://shop.mushroommob.org") {
  fail(`shopUrl should be https://shop.mushroommob.org, got ${shopUrl ?? "nothing"}`);
}
for (const source of ["/merch", "/merch/"]) {
  const line = `${source} ${shopUrl} 301`;
  if (!redirects.split("\n").includes(line)) fail(`Missing permanent redirect: ${line}`);
}

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
if (!robots.includes("Sitemap: https://mushroommob.org/sitemap-index.xml")) {
  fail("robots.txt does not point at sitemap-index.xml");
}
if (!existsSync(join(dist, "sitemap-index.xml"))) fail("sitemap-index.xml was not built");

const sitemapFiles = readdirSync(dist).filter((name) => name.startsWith("sitemap"));
if (sitemapFiles.length === 0) fail("No sitemap file");
const sitemap = sitemapFiles.map((name) => readFileSync(join(dist, name), "utf8")).join("\n");
for (const slug of [
  "/journal/what-the-human-trials-show-about-lions-mane-and-the-brain",
  "/journal/can-psilocybin-reopen-a-learning-window",
  "/journal/mind-expanding-mushrooms-and-depression-what-the-trials-show",
  "/journal/what-the-human-studies-found-about-turkey-tail",
  "/journal/chaga-the-charcoal-black-mushroom-on-birch-trees",
  "/journal/growing-shiitake-on-logs",
  "/journal/how-to-recognize-chanterelles",
  "/journal/snow-fungus-for-memory-and-hydrated-skin",
  "/journal/grow-oyster-mushrooms-in-a-five-gallon-bucket",
  "/journal/wild-mushroom-risotto-with-dried-morels",
  "/journal/why-maitake-makes-people-dance",
  "/journal/grow-wine-caps-in-a-bed-of-wood-chips",
  "/journal/hunting-morels-and-cooking-them-right",
  "/offerings",
  "/reading-list",
  "/about",
]) {
  if (!sitemap.includes(slug)) fail(`Sitemap missing ${slug}`);
}
if (sitemap.includes("/thanks")) fail("Sitemap includes /thanks");
if (sitemap.includes("/merch")) fail("Sitemap includes /merch, which redirects to the shop");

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
  '<meta name="p:domain_verify" content="39c4b9ffb77fa9eb434c51d9dd2eeb71">',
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
const formId = newsletterSource.match(/export const newsletterFormId = "([^"]+)"/)?.[1];
const formUid = newsletterSource.match(/export const newsletterUid = "([^"]+)"/)?.[1];
if (!action) fail("newsletterAction constant is missing from src/config/newsletter.ts");
if (formId !== "10348749") fail(`newsletterFormId should be 10348749, got ${formId ?? "nothing"}`);
if (formUid !== "e91ce60829") fail(`newsletterUid should be e91ce60829, got ${formUid ?? "nothing"}`);
const signupOpen = /^https:\/\/app\.kit\.com\/forms\/\d+\/subscriptions$/.test(action ?? "");
const privacy = "One note a month. Unsubscribe anytime. We never sell your email.";
const cheatSheetOffer = "what human trials show, and what is still early lab research";
if (home.includes("mushroom-mob.kit.com")) fail("Homepage still links the old Kit landing page");
if (!home.includes(privacy)) fail("Homepage missing the privacy line");
if (!home.includes(cheatSheetOffer)) fail("Homepage signup is missing the cheat sheet offer");
if (!home.includes("Monthly Mushroom Mob updates")) fail("Homepage signup is missing monthly updates");
if (!home.includes('type="email"')) fail("Homepage email field is missing type=email");
if (!home.includes('name="email_address"')) fail("Homepage form is missing email_address");
if (!home.includes("required")) fail("Homepage email field is missing required");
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
const merchHref = (className) => {
  const block = home.match(new RegExp(`<nav class="${className}"[\\s\\S]*?<\\/nav>`));
  const anchor = block?.[0].match(/<a\b[^>]*href="([^"]*)"[^>]*>\s*Merch\s*<\/a>/);
  return anchor?.[1];
};
if (merchHref("nav") !== shopUrl) {
  fail(`Header Merch link points at ${merchHref("nav") ?? "nothing"}`);
}
if (merchHref("footer-nav") !== shopUrl) {
  fail(`Footer Merch link points at ${merchHref("footer-nav") ?? "nothing"}`);
}
function signupForm(html) {
  const forms = html.match(/<form\b[\s\S]*?<\/form>/g) ?? [];
  return forms.find((form) => form.includes('name="email_address"')) ?? "";
}

const homeForm = signupForm(home);
if (!homeForm) fail("Homepage signup form is missing");
if (signupOpen) {
  if (!homeForm.includes(`action="${action}"`)) fail("Homepage form is missing the Kit action");
  if (!homeForm.includes('method="post"')) fail("Homepage form should POST");
  if (!homeForm.includes(`data-sv-form="${formId}"`)) fail("Homepage form is missing data-sv-form");
  if (!homeForm.includes(`data-uid="${formUid}"`)) fail("Homepage form is missing data-uid");
  if (!homeForm.includes('type="email"') || !homeForm.includes("required")) {
    fail("Homepage email field is not a required email input");
  }
  if (!homeForm.includes('type="submit"')) fail("Homepage signup button does not submit");
  if (homeForm.includes("disabled")) fail("Live signup form is still disabled");
  if (home.includes("Signup opens soon")) fail("Live form still says Signup opens soon");
} else {
  if (!home.includes("Signup opens soon")) fail("Placeholder form should say Signup opens soon");
  if (action && home.includes(action)) fail("Placeholder Kit action was rendered");
  if (!homeForm.includes("disabled")) fail("Placeholder form should be disabled");
}

if (pages.some((path) => path.endsWith("/merch/index.html") || path.endsWith("/merch.html"))) {
  fail("Merch page was built; /merch and /merch/ should redirect to the shop");
}

const thanks = pages.find(
  (path) => path.endsWith("/thanks/index.html") || path.endsWith("/thanks.html"),
);
if (!thanks) fail("Thanks page was not built");
else {
  const html = readFileSync(thanks, "utf8");
  if (!html.includes('name="robots" content="noindex"')) fail("Thanks page is missing noindex");
  if (!html.includes("Check your inbox to confirm")) fail("Thanks page missing headline");
  if (!html.includes("gregory@mushroommob.org")) fail("Thanks page missing the confirmation sender");
  if (!html.includes("Confirm your spot and grab the Mushroom Evidence Cheat Sheet")) {
    fail("Thanks page missing the confirmation subject");
  }
  if (!html.includes("confirmation button")) fail("Thanks page missing the confirmation step");
  if (!html.includes("Mushroom Evidence Cheat Sheet")) fail("Thanks page missing the cheat sheet");
  if (!html.includes("within a minute") || !html.includes("spam") || !html.includes("promotions")) {
    fail("Thanks page missing the spam or promotions note");
  }
  if (!html.includes('href="/journal"')) fail("Thanks page missing the journal link");
  if (html.includes("/downloads/")) fail("Thanks page still links a download");
  if (html.includes("<form")) fail("Thanks page should not include a signup form");
  if (/grow checklist|First Home-Grow Checklist|first-home-grow-checklist/i.test(html)) {
    fail("Thanks page still mentions the grow checklist");
  }
}

for (const file of [
  "downloads/mushroom-evidence-cheat-sheet.pdf",
  "downloads/first-home-grow-checklist.pdf",
]) {
  if (existsSync(join(dist, file))) fail(`Held download is still published: ${file}`);
}

const cheatSheetArticle = pages.find((path) => path.includes("what-the-human-trials-show"));
if (cheatSheetArticle) {
  const html = readFileSync(cheatSheetArticle, "utf8");
  const forms = html.match(/<form\b/g) ?? [];
  if (forms.length !== 1) fail(`Article has ${forms.length} signup forms, expected 1`);
  if (!html.includes("Curious how strong the evidence is?")) {
    fail("Article is missing the cheat sheet signup");
  }
  if (!html.includes("10 popular mushrooms, what human trials show, and what is still early lab research")) {
    fail("Article signup is missing the cheat sheet blurb");
  }
  if (!html.includes("Monthly Mushroom Mob updates")) {
    fail("Article signup is missing monthly updates");
  }
  const articleForm = signupForm(html);
  if (signupOpen) {
    if (!articleForm.includes(`action="${action}"`) || !articleForm.includes('method="post"')) {
      fail("Article signup form is not posting to Kit");
    }
    if (!articleForm.includes(`data-sv-form="${formId}"`) || !articleForm.includes(`data-uid="${formUid}"`)) {
      fail("Article signup form is missing Kit embed attributes");
    }
    if (articleForm.includes("disabled")) fail("Article signup form is still disabled");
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
for (const path of pages) {
  const html = readFileSync(path, "utf8");
  const form = signupForm(html);
  if (!form) continue;
  if (!signupOpen) continue;
  if (!form.includes(`action="${action}"`) || !form.includes('method="post"')) {
    fail(`Signup form is not posting to Kit on ${path}`);
  }
  if (!form.includes(`data-sv-form="${formId}"`) || !form.includes(`data-uid="${formUid}"`)) {
    fail(`Signup form is missing Kit embed attributes on ${path}`);
  }
  if (!form.includes('type="submit"') || form.includes("disabled")) {
    fail(`Signup form is not submittable on ${path}`);
  }
}
if (/\/downloads\//.test(allHtml)) fail("Built site still links /downloads/");
if (/first-home-grow-checklist|First Home-Grow Checklist|grow checklist/i.test(allHtml)) {
  fail("Built site still mentions the held grow checklist");
}
if (allHtml.includes("Signup opens soon") && signupOpen) {
  fail("A live page still says Signup opens soon");
}
if (allHtml.includes("mushroommob0c-20")) fail("Retired Amazon tag mushroommob0c-20 is present");
if (allHtml.includes("rfsn=")) fail("Retired FreshCap affiliate code rfsn is present");
if (allHtml.includes("if-cdn.com")) fail("Gamma iframe proxy was copied into the site");
if (allHtml.includes("shop.realmushrooms.com")) fail("Retired Real Mushrooms ref link is present");
if (allHtml.includes("mushroom-mob-shop.fourthwall.com")) {
  fail("Built site still links the old Fourthwall shop");
}
if (allHtml.includes('href="/merch"') || allHtml.includes('href="/merch/"')) {
  fail("Built site still links /merch");
}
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
