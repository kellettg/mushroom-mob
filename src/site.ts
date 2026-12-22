/**
 * Site-wide settings the owner can change in one place.
 * The newsletter form action lives in src/config/newsletter.ts.
 * The shop address lives in src/config/shop.ts.
 */
import { shopUrl } from "./config/shop";

export const site = {
  name: "Mushroom Mob",
  url: "https://mushroommob.org",
  email: "contact@mushroommob.org",
  tagline: "A journal for the mushroom-curious",
} as const;

/** Official profiles used in the footer and in Organization JSON-LD. */
export const profiles = {
  x: "https://x.com/TheMushroomMob",
  pinterest: "https://www.pinterest.com/MushroomMob",
  facebook: "https://facebook.com/1525941237267174",
} as const;

export const disclosures = {
  footer:
    "We earn a commission on some links, at no cost to you. For educational purposes only, not medical advice.",
  affiliate: "Affiliate disclosure: We earn a commission on some links at no extra cost to you.",
  medical:
    "Medical disclaimer: For educational purposes only. Nothing here is medical advice. Talk to your clinician before starting any supplement.",
  amazon: "As an Amazon Associate we earn from qualifying purchases.",
};

/** Header and footer both render this list, in this order. */
export const nav = [
  { href: "/journal", label: "Journal" },
  { href: "/offerings", label: "Offerings" },
  { href: shopUrl, label: "Merch" },
  { href: "/reading-list", label: "Reading List" },
  { href: "/about", label: "About" },
] as const;
