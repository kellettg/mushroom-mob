/**
 * Site-wide settings the owner can change in one place.
 * The newsletter form posts here. No email provider is wired up beyond
 * the Kit page the current site already links to. See README.
 */
export const site = {
  name: "Mushroom Mob",
  url: "https://mushroommob.org",
  email: "phatslyce@gmail.com",
  tagline: "A journal for the mushroom-curious",
} as const;

export const newsletter = {
  action: "https://mushroom-mob.kit.com/8a7e041e90",
  method: "get" as "get" | "post",
  emailField: "email_address",
  eyebrow: "The Mushroom Mob newsletter",
  heading: "Get a seat at the table: the weekly sit-down",
  text: "One short note a week: a mushroom to get to know, a study worth reading, and a recipe to try.",
  button: "Subscribe",
};

export const disclosures = {
  footer:
    "We earn a commission on some links, at no cost to you. For educational purposes only, not medical advice.",
  affiliate: "Affiliate disclosure: We earn a commission on some links at no extra cost to you.",
  medical:
    "Medical disclaimer: For educational purposes only. Nothing here is medical advice. Talk to your clinician before starting any supplement.",
  amazon: "As an Amazon Associate we earn from qualifying purchases.",
};

export const nav = [
  { href: "/journal", label: "Journal" },
  { href: "/offerings", label: "Offerings" },
  { href: "/reading-list", label: "Reading List" },
  { href: "/about", label: "About" },
] as const;
