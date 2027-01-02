import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = "dist";
const failures = [];
const fail = (message) => failures.push(message);

const rss = readFileSync(join(dist, "rss.xml"), "utf8");
const items = rss.split("<item>").slice(1);
if (items.length !== 38) fail(`RSS has ${items.length} items, expected 38`);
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
for (const source of ["/sitemap.xml", "/sitemap.xml/"]) {
  const line = `${source} /sitemap-index.xml 301`;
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
  "/journal/how-to-choose-mushroom-grow-bags-for-oyster-mushrooms",
  "/journal/oregon-legal-psilocybin-services",
  "/journal/snow-fungus-for-memory-and-hydrated-skin",
  "/journal/grow-oyster-mushrooms-in-a-five-gallon-bucket",
  "/journal/wild-mushroom-risotto-with-dried-morels",
  "/journal/mushroom-coffee-focus-claims-checked-against-the-research",
  "/journal/what-a-december-review-of-15-trials-found-about-mushrooms-memory-and-mood",
  "/journal/beta-glucans-on-the-mushroom-label",
  "/journal/mushrooms-vitamin-d-from-sunlight-or-uv-lamps",
  "/journal/what-a-daily-king-oyster-snack-did-for-blood-sugar",
  "/journal/the-termite-farmed-mushroom-tested-on-memory",
  "/journal/why-your-mushrooms-grow-better-with-the-lights-on",
  "/journal/swapping-some-of-your-beef-for-white-button-mushrooms",
  "/journal/why-maitake-makes-people-dance",
  "/journal/grow-wine-caps-in-a-bed-of-wood-chips",
  "/journal/hunting-morels-and-cooking-them-right",
  "/journal/topics/medicinal-mushrooms",
  "/journal/topics/grow-and-forage",
  "/journal/topics/kitchen",
  "/journal/topics/mind-and-consciousness",
  "/journal/topics/books",
  "/offerings",
  "/reading-list",
  "/about",
  "/privacy",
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
  '<meta name="impact-site-verification" value="85039c77-683b-452b-a63d-3a97458465cc">',
  'property="og:image"',
  'name="twitter:image"',
  "Get the Mushroom Evidence Cheat Sheet",
  "Jens Heidler",
  "https://www.youtube.com/channel/UCIZpKZH73Xr8udmjGmzp_IA",
  "We earn a commission on some links, at no cost to you. For educational purposes only, not medical advice.",
  'localStorage.setItem("umami.disabled", "1")',
  'localStorage.removeItem("umami.disabled")',
  "newsletter-signup",
  "Analytics off for this browser",
]) {
  if (!home.includes(needle)) fail(`Homepage missing ${needle}`);
}
const umamiOffAt = home.indexOf('localStorage.setItem("umami.disabled", "1")');
const umamiScriptAt = home.indexOf("https://cloud.umami.is/script.js");
if (umamiOffAt === -1 || umamiScriptAt === -1 || umamiOffAt > umamiScriptAt) {
  fail("Umami opt-out must run before the tracker script");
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
if (!home.includes('href="/privacy/"')) fail("Homepage footer is missing the Privacy link");
const decode = (value) =>
  value.replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
const anchorLabels = (html) =>
  [...html.matchAll(/<a\b[^>]*>([^<]*)<\/a>/g)].map((match) => decode(match[1].trim()));
const headerNav = home.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
const footerNav = home.match(/<nav class="footer-nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
const journalMenu = headerNav.match(/<ul\b[^>]*class="journal-menu"[^>]*>[\s\S]*?<\/ul>/)?.[0] ?? "";
const headerLabels = anchorLabels(journalMenu ? headerNav.replace(journalMenu, "") : headerNav);
const footerLabels = anchorLabels(footerNav);
const menuLabels = anchorLabels(journalMenu);
const expectedMenu = [
  "All articles",
  "Medicinal Mushrooms",
  "Grow & Forage",
  "Kitchen",
  "Mind & Consciousness",
  "Books",
];
if (menuLabels.join("|") !== expectedMenu.join("|")) {
  fail(`Journal menu is [${menuLabels.join(", ")}]`);
}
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
  if (!html.includes('href="/journal/"')) fail("Thanks page missing the journal link");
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
const offeringsPage = pages.find(
  (path) => path.endsWith("/offerings/index.html") || path.endsWith("/offerings.html"),
);
if (!offeringsPage) fail("Offerings page was not built");
else {
  const offeringsHtml = readFileSync(offeringsPage, "utf8");
  if (!offeringsHtml.includes("https://www.mushroomgrowkitco.com/MUSHMOB")) {
    fail("Offerings page is missing the Mushroom Grow Kit Co. affiliate link");
  }
  if (!offeringsHtml.includes("/images/offerings/mushroom-grow-kit-co-logo.png")) {
    fail("Offerings page is missing the Mushroom Grow Kit Co. logo");
  }
  if (
    !offeringsHtml.includes(
      'href="https://www.mushroomgrowkitco.com/MUSHMOB" rel="sponsored noopener noreferrer"',
    ) &&
    !offeringsHtml.includes(
      'rel="sponsored noopener noreferrer" href="https://www.mushroomgrowkitco.com/MUSHMOB"',
    )
  ) {
    fail("Offerings Mushroom Grow Kit Co. link is missing sponsored rel");
  }
  const northSporeGrowKits =
    "https://northspore.sjv.io/c/3921163/1795292/21280?u=https%3A%2F%2Fnorthspore.com%2Fcollections%2Fgrow-kits";
  if (!offeringsHtml.includes(northSporeGrowKits)) {
    fail("Offerings page is missing the North Spore affiliate link");
  }
  if (!offeringsHtml.includes("/images/offerings/north-spore-logo.png")) {
    fail("Offerings page is missing the North Spore logo");
  }
  if (!offeringsHtml.includes('alt="North Spore logo"')) {
    fail("Offerings page is missing the North Spore logo alt text");
  }
  if (
    !offeringsHtml.includes(`href="${northSporeGrowKits}" rel="sponsored noopener noreferrer"`) &&
    !offeringsHtml.includes(`rel="sponsored noopener noreferrer" href="${northSporeGrowKits}"`)
  ) {
    fail("Offerings North Spore link is missing sponsored rel");
  }
  if (!offeringsHtml.includes("Affiliate disclosure:")) {
    fail("Offerings page is missing the affiliate disclosure");
  }
}
if (!readFileSync(join(dist, "admin/index.html"), "utf8").includes("sveltia-cms.js")) {
  fail("Admin page is missing");
}
if (!readFileSync(join(dist, "admin/config.yml"), "utf8").includes("name: github")) {
  fail("CMS config is missing the GitHub backend");
}

const privacyPage = pages.find(
  (path) => path.endsWith("/privacy/index.html") || path.endsWith("/privacy.html"),
);
if (!privacyPage) fail("Privacy page was not built");
else {
  const privacyHtml = readFileSync(privacyPage, "utf8");
  if (!/<h1\b[^>]*>Privacy Policy<\/h1>/.test(privacyHtml)) {
    fail("Privacy page is missing the Privacy Policy heading");
  }
  if (!privacyHtml.includes("Effective date: December 31, 2026")) {
    fail("Privacy page is missing the effective date");
  }
  if (!privacyHtml.includes("Data deletion")) fail("Privacy page is missing the Data deletion section");
  if (!privacyHtml.includes("Cloudflare Web Analytics")) {
    fail("Privacy page is missing Cloudflare Web Analytics");
  }
  if (!privacyHtml.includes("mushroommob-20")) fail("Privacy page is missing the Amazon Associates tag");
  if (!privacyHtml.includes("Kit")) fail("Privacy page is missing the Kit newsletter");
}

for (const path of pages) {
  if (path.includes("/admin/")) continue;
  const html = readFileSync(path, "utf8");
  if (!html.includes('href="/privacy/"')) fail(`Privacy footer link missing on ${path}`);
}

if (!home.includes('href="https://x.com/TheMushroomMob"')) {
  fail("Homepage footer is missing the X link");
}
if (!home.includes('href="https://www.pinterest.com/MushroomMob"')) {
  fail("Homepage footer is missing the Pinterest link");
}
if (!home.includes('href="https://facebook.com/1525941237267174"')) {
  fail("Homepage footer is missing the Facebook link");
}
const homeTitle = home.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
if (homeTitle !== "The family business is your health · Mushroom Mob") {
  fail(`Homepage title is "${homeTitle}"`);
}
if ((homeTitle.match(/Mushroom Mob/g) ?? []).length !== 1) {
  fail("Homepage title still repeats the brand");
}

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .join("\n");
}

const homeLd = jsonLd(home);
if (!homeLd.includes('"@type":"Organization"')) fail("Homepage is missing Organization JSON-LD");
if (!homeLd.includes('"@type":"WebSite"')) fail("Homepage is missing WebSite JSON-LD");
if (!homeLd.includes('"url":"https://mushroommob.org/"')) {
  fail("Homepage JSON-LD is missing the site URL");
}
if (!homeLd.includes('"logo":"https://mushroommob.org/images/logo.jpg"')) {
  fail("Homepage Organization JSON-LD is missing the logo");
}
for (const profile of [
  "https://x.com/TheMushroomMob",
  "https://www.pinterest.com/MushroomMob",
  "https://facebook.com/1525941237267174",
  "https://shop.mushroommob.org",
]) {
  if (!homeLd.includes(profile)) fail(`Homepage Organization JSON-LD is missing ${profile}`);
}

for (const path of pages) {
  if (!path.includes("/journal/")) continue;
  const html = readFileSync(path, "utf8");
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  if (!title) fail(`Missing title on ${path}`);
  if (title.length > 70) fail(`Title is ${title.length} characters: ${title}`);
  if (!description) fail(`Missing description on ${path}`);
  if (description.length > 165) fail(`Description is ${description.length} characters on ${path}`);
  if (description.startsWith("Safety first")) {
    fail(`Search description still leads with the safety notice on ${path}`);
  }
}

for (const slug of ["how-to-recognize-chanterelles", "meet-the-death-cap-before-you-forage"]) {
  const file = pages.find((path) => path.includes(slug));
  if (!file) fail(`Missing ${slug}`);
  else if (!readFileSync(file, "utf8").includes("1-800-222-1222")) {
    fail(`Poison Control notice missing from the body of ${slug}`);
  }
}
const snowBlurb =
  "Evidence rating: Promising. In an eight-week double-blind human trial of 75 adults with memory complaints";
const snowSearch =
  "Snow mushroom, also called snow fungus. An eight-week trial of 75 adults found better memory scores, and lab work points toward skin hydration.";
if (!home.includes(snowBlurb)) fail("Homepage card lost the original snow fungus blurb");
const journalIndex = pages.find((path) => path.endsWith("/journal/index.html") || path.endsWith("/journal.html"));
if (!journalIndex || !readFileSync(journalIndex, "utf8").includes(snowBlurb)) {
  fail("Journal card lost the original snow fungus blurb");
}
if (!rss.includes(snowBlurb)) fail("RSS lost the original snow fungus description");
const snowPage = pages.find((path) => path.includes("snow-fungus-for-memory-and-hydrated-skin"));
if (!snowPage) fail("Snow fungus article was not built");
else {
  const snowHtml = readFileSync(snowPage, "utf8");
  const snowMeta = decode(snowHtml.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  if (snowMeta !== snowSearch) fail(`Snow fungus search description is "${snowMeta}"`);
  const snowLd = jsonLd(snowHtml);
  if (!snowLd.includes(snowSearch)) fail("Snow fungus structured data is missing the short description");
  if (snowLd.includes("double-blind")) fail("Snow fungus structured data uses the card blurb");
}
const topicCards = pages.find((path) => path.includes("medicinal-mushrooms"));
if (!topicCards || !readFileSync(topicCards, "utf8").includes(snowBlurb)) {
  fail("Topic page card lost the original snow fungus blurb");
}

const morelPage = pages.find((path) => path.includes("hunting-morels-and-cooking-them-right"));
if (!morelPage || !readFileSync(morelPage, "utf8").includes("Cook every morel")) {
  fail("Morel article lost the cooking guidance");
}

const css = readFileSync("src/styles/global.css", "utf8");
if (
  !css.includes(
    ".video-frame {\n  margin: 1.2rem 0 0.6rem;\n  aspect-ratio: 16 / 9;\n  background: #000;",
  )
) {
  fail("Homepage video frame size changed");
}

if (!robots.includes("User-agent: *") || !robots.includes("Allow: /") || robots.includes("Disallow")) {
  fail("robots.txt no longer welcomes every crawler");
}
if (/GPTBot|ClaudeBot|Google-Extended|PerplexityBot|CCBot|Applebot/.test(robots)) {
  fail("robots.txt names an AI crawler");
}

const lionsHtml = readFileSync(article, "utf8");
const lionsLd = jsonLd(lionsHtml);
if (!lionsLd.includes('"@type":"Article"')) fail("Lion's mane article is missing Article JSON-LD");
if (!lionsLd.includes('"datePublished":"2026-12-11"')) fail("Lion's mane datePublished is missing");
if (lionsLd.includes("dateModified")) fail("Article JSON-LD invented a dateModified");
if (!lionsLd.includes('"author":{"@type":"Organization","name":"Mushroom Mob"')) {
  fail("Article author is not the Mushroom Mob organization");
}
if (lionsHtml.includes("<time")) fail("A visible date was added to an article");

function expectRecipe(slug, time, ingredient) {
  const file = pages.find((path) => path.includes(slug));
  if (!file) {
    fail(`Missing recipe page ${slug}`);
    return;
  }
  const html = readFileSync(file, "utf8");
  const data = jsonLd(html);
  if (!data.includes('"@type":"Recipe"')) fail(`${slug} is missing Recipe JSON-LD`);
  if (!data.includes(`"totalTime":"${time}"`)) fail(`${slug} recipe time is not ${time}`);
  if (!data.includes(ingredient)) fail(`${slug} recipe JSON-LD is missing an ingredient from the page`);
  if (!html.includes(ingredient)) fail(`${slug} page is missing ${ingredient}`);
  if (data.includes("dateModified")) fail(`${slug} recipe invented a dateModified`);
}
expectRecipe("wild-mushroom-risotto-with-dried-morels", "PT1H15M", "1 ounce dried morel mushrooms");
expectRecipe("shiitake-tofu-and-mustard-greens-soup", "PT1H45M", "14 oz firm tofu");
expectRecipe(
  "seared-oyster-mushrooms-with-garlic-and-onion",
  "PT20M",
  "8 oz (225 g) oyster mushrooms",
);
expectRecipe(
  "swapping-some-of-your-beef-for-white-button-mushrooms",
  "PT55M",
  "12 ounces white button mushrooms, trimmed",
);

const topicPage = pages.find((path) => path.includes("medicinal-mushrooms"));
if (!topicPage) fail("Medicinal Mushrooms topic page was not built");
else {
  const html = readFileSync(topicPage, "utf8");
  const data = jsonLd(html);
  if (!data.includes('"@type":"CollectionPage"')) fail("Topic page is missing CollectionPage JSON-LD");
  if (!html.includes("What the human trials show about lion")) {
    fail("Medicinal topic page is missing its lion's mane card");
  }
  if (!html.includes('href="/journal/topics/medicinal-mushrooms/"')) {
    fail("Medicinal topic label does not link to the topic page");
  }
}

const llmsPath = join(dist, "llms.txt");
if (!existsSync(llmsPath)) fail("llms.txt was not built");
else {
  const llms = readFileSync(llmsPath, "utf8");
  if (!llms.startsWith("# Mushroom Mob")) fail("llms.txt is missing the site name");
  if (!llms.includes("https://mushroommob.org/journal/topics/grow-and-forage/")) {
    fail("llms.txt is missing a topic URL");
  }
  if (!llms.includes("https://mushroommob.org/journal/what-the-human-trials-show-about-lions-mane-and-the-brain/")) {
    fail("llms.txt is missing a journal URL");
  }
  if (!llms.includes("https://mushroommob.org/privacy/")) {
    fail("llms.txt is missing the Privacy Policy URL");
  }
  if (llms.includes("amatoxins account for more than 90 percent")) {
    fail("llms.txt includes article body text");
  }
  if (llms.length > 20000) fail(`llms.txt is ${llms.length} characters`);
}
if (sitemap.includes("/llms.txt")) fail("Sitemap includes llms.txt");

const growKitPage = pages.find((path) => path.includes("your-first-mushroom-grow-kit"));
if (!growKitPage) fail("Grow kit article was not built");
else {
  const html = readFileSync(growKitPage, "utf8");
  if (!html.includes("Our picks")) fail("Grow kit article is missing the Our picks box");
  if (!html.includes("Affiliate disclosure:")) fail("Grow kit picks box is missing the affiliate disclosure");
  if (!html.includes("grow-your-own-pink-oyster-mushrooms")) {
    fail("Grow kit article is missing the North Spore pink oyster product link");
  }
  if (!html.includes("blocksbox-monthly-mushroom-kit-subscription")) {
    fail("Grow kit article is missing the North Spore BlocksBox product link");
  }
  if (html.includes("collections%2Findoor-grow-kits") || html.includes("collections/indoor-grow-kits")) {
    fail("Grow kit article still links the indoor grow kits collection");
  }
}
const mousePage = pages.find((path) => path.includes("psilocybin-gave-mouse-brains"));
if (!mousePage) fail("Mouse brain article was not built");
else {
  const html = readFileSync(mousePage, "utf8");
  if (html.includes("Our picks")) fail("Mouse brain article should not have an Our picks box");
  if (!html.includes("/journal/your-first-mushroom-grow-kit/")) {
    fail("Mouse brain article is missing the grow kit guide link");
  }
  if (!html.includes("/journal/what-the-human-trials-show-about-lions-mane-and-the-brain/")) {
    fail("Mouse brain article is missing the lion's mane guide link");
  }
}
const lionsPage = pages.find((path) => path.includes("what-the-human-trials-show-about-lions-mane"));
if (lionsPage && readFileSync(lionsPage, "utf8").includes("Our picks")) {
  fail("Lion's mane research article should not have an Our picks box");
}
if (!home.includes("Start growing")) fail("Homepage is missing the Start growing guides section");
if (!home.includes("/journal/your-first-mushroom-grow-kit/")) {
  fail("Homepage is missing the grow kit guide link");
}
const readingPage = pages.find(
  (path) => path.endsWith("/reading-list/index.html") || path.endsWith("/reading-list.html"),
);
if (!readingPage) fail("Reading list page was not built");
else if (!readFileSync(readingPage, "utf8").includes("/journal/your-first-mushroom-grow-kit/")) {
  fail("Reading list is missing the grow kit guide link");
}
const shiitakePage = pages.find((path) => path.includes("growing-shiitake-on-logs"));
if (!shiitakePage) fail("Shiitake log article was not built");
else {
  const html = readFileSync(shiitakePage, "utf8");
  if (!html.includes("Our picks")) fail("Shiitake log article is missing the Our picks box");
  if (!html.includes("products%2Fshiitake-plug-spawn") && !html.includes("products/shiitake-plug-spawn")) {
    fail("Shiitake log article is missing the plug spawn product link");
  }
}
const winePage = pages.find((path) => path.includes("grow-wine-caps-in-a-bed-of-wood-chips"));
if (!winePage) fail("Wine cap article was not built");
else {
  const html = readFileSync(winePage, "utf8");
  if (!html.includes("Our picks")) fail("Wine cap article is missing the Our picks box");
  if (!html.includes("wine-cap-sawdust-spawn")) fail("Wine cap article is missing the spawn product link");
  if (!html.includes("wine-cap-bed-bundle")) fail("Wine cap article is missing the bed kit product link");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Checked ${pages.length} pages, ${items.length} RSS items, ${oldPaths.length} redirects.`);
