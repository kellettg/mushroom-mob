import type { CollectionEntry } from "astro:content";

export type Article = CollectionEntry<"articles">;
export type Book = CollectionEntry<"reading">;

const affiliate =
  /amazon\.com|realmushrooms\.com|soulcybin\.org|mushroomgrowkitco\.com|northspore\.sjv\.io|tag=mushroommob|snowball=|rfsn=/i;

export function sortArticles(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => a.data.order - b.data.order);
}

export function sortBooks(books: Book[]): Book[] {
  return [...books].sort((a, b) => a.data.order - b.data.order);
}

export function linkFlags(markdown: string) {
  return {
    affiliate: affiliate.test(markdown),
    amazon: /amazon\.com|tag=mushroommob/i.test(markdown),
  };
}

/** Required educational note for health and science articles. */
export const medicalNote = "For educational purposes only. Nothing here is medical advice.";

const healthCategories = new Set(["Medicinal Mushrooms", "Mind & Consciousness"]);

const healthClaim =
  /\b(health|medical|clinician|supplement|depression|memory|vitamin D|blood sugar|immune|toxic|poison|amatoxin|psilocybin|psilocin|safety first|nutrition|protein)\b/i;

/**
 * Show the short medical note when the article is in a health category or
 * makes health claims, unless the affiliate Disclosure or the article body
 * already carries the same note.
 */
export function showsMedicalNote(
  article: Article,
  flags: { affiliate: boolean },
): boolean {
  const body = article.body ?? "";
  if (flags.affiliate) return false;
  if (body.includes(medicalNote)) return false;
  if (healthCategories.has(article.data.category)) return true;
  const articleBody = body.split(/\n## Keep reading\b/)[0] ?? body;
  const haystack = `${article.data.title}\n${article.data.description}\n${article.data.seoDescription ?? ""}\n${articleBody}`
    .replace(/\[([^\]]+)\]\([^)]+\)/g, " ")
    .replace(/https?:\/\/\S+/g, " ");
  return healthClaim.test(haystack);
}

/** Reading-list sections in editorial order, with each section's introduction once. */
export function bookSections(books: Book[]) {
  const sections: { title: string; intro: string; books: Book[] }[] = [];
  for (const book of sortBooks(books)) {
    const current = sections.at(-1);
    if (!current || current.title !== book.data.section) {
      sections.push({
        title: book.data.section,
        intro: book.data.sectionIntro ?? "",
        books: [book],
      });
    } else {
      current.books.push(book);
    }
  }
  return sections;
}
