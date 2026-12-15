/**
 * Fourthwall shop URL. This is the one line to change.
 *
 * A real https address turns the Merch button into a link.
 * While shopUrl is empty, the button stays disabled
 * and reads "Shop opens soon".
 */
export const shopUrl = "https://mushroom-mob-shop.fourthwall.com";

/** True only after shopUrl is a real https address. */
export function shopIsOpen(url: string = shopUrl): boolean {
  return /^https:\/\/\S+$/.test(url);
}
