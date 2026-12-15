/**
 * Fourthwall shop URL. This is the one line to change.
 *
 * Paste the live shop address here when the store opens.
 * While shopUrl is empty, the Merch button stays disabled
 * and reads "Shop opens soon".
 */
export const shopUrl = "";

/** True only after shopUrl is a real https address. */
export function shopIsOpen(url: string = shopUrl): boolean {
  return /^https:\/\/\S+$/.test(url);
}
