/**
 * Kit form action. This is the one line to change.
 *
 * In Kit, open the form, choose Embed, then HTML. Replace KIT_FORM_ID
 * with the numeric id from the action URL:
 * https://app.kit.com/forms/1234567/subscriptions
 *
 * While KIT_FORM_ID is still in the URL, the form stays disabled and
 * shows "Signup opens soon", so a broken form never ships.
 */
export const newsletterAction = "https://app.kit.com/forms/KIT_FORM_ID/subscriptions";

/** Anchor for the homepage signup. The footer cheat-sheet link points here. */
export const newsletterId = "newsletter";

export const newsletterLink = {
  href: `/#${newsletterId}`,
  label: "Free cheat sheet",
};

/** True only after KIT_FORM_ID is replaced with a numeric Kit form id. */
export function newsletterIsOpen(action: string = newsletterAction): boolean {
  return /^https:\/\/app\.kit\.com\/forms\/\d+\/subscriptions$/.test(action);
}

export const newsletter = {
  action: newsletterAction,
  method: "post" as const,
  emailField: "email_address",
  eyebrow: "Free for new subscribers",
  heading: "Get the Mushroom Evidence Cheat Sheet",
  text: "Three pages rating 8 popular mushrooms on the evidence from human studies, with the amounts studied and the cautions. A bonus home-grow checklist comes along, then one note a month.",
  button: "Send me the cheat sheet",
  privacy: "One note a month. Unsubscribe anytime. We never sell your email.",
  pendingNote: "Signup opens soon",
  article: {
    heading: "Curious how strong the evidence is?",
    text: "The free Mushroom Evidence Cheat Sheet is three pages rating 8 popular mushrooms on the evidence from human studies, with the amounts studied and the cautions. A home-grow checklist comes along as a bonus.",
  },
};
