/**
 * Live Kit inline form. These values come from the HTML embed in Kit.
 *
 * If the action stops matching a numeric Kit form id, the signup stays
 * disabled and shows "Signup opens soon", so a broken form never ships.
 */
export const newsletterFormId = "10348749";
export const newsletterUid = "e91ce60829";
export const newsletterAction = "https://app.kit.com/forms/10348749/subscriptions";

/** Anchor for the homepage signup. The footer cheat-sheet link points here. */
export const newsletterId = "newsletter";

export const newsletterLink = {
  href: `/#${newsletterId}`,
  label: "Free cheat sheet",
};

/** True only when the action points at a numeric Kit form id. */
export function newsletterIsOpen(action: string = newsletterAction): boolean {
  return /^https:\/\/app\.kit\.com\/forms\/\d+\/subscriptions$/.test(action);
}

export const newsletter = {
  action: newsletterAction,
  formId: newsletterFormId,
  uid: newsletterUid,
  method: "post" as const,
  emailField: "email_address",
  eyebrow: "Free for new subscribers",
  heading: "Get the Mushroom Evidence Cheat Sheet",
  text: "A free sheet on 10 popular mushrooms, what human trials show, and what is still early lab research. Monthly Mushroom Mob updates come with it.",
  button: "Send me the cheat sheet",
  privacy: "One note a month. Unsubscribe anytime. We never sell your email.",
  pendingNote: "Signup opens soon",
  article: {
    heading: "Curious how strong the evidence is?",
    text: "The free Mushroom Evidence Cheat Sheet covers 10 popular mushrooms, what human trials show, and what is still early lab research. Monthly Mushroom Mob updates come with it.",
  },
};
