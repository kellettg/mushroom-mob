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
