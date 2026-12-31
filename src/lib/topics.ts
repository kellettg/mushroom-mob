/** Journal topics, in the order they appear in the Journal menu. */
export const topics = [
  {
    name: "Medicinal Mushrooms",
    slug: "medicinal-mushrooms",
    intro:
      "The studies, the doses, and the cautions that belong in the same conversation. We stay with what the researchers measured.",
    description:
      "Journal guides on lion's mane, reishi, turkey tail, chaga, cordyceps, maitake, and snow fungus, with the evidence and the cautions written beside them.",
  },
  {
    name: "Grow & Forage",
    slug: "grow-and-forage",
    intro:
      "Kits, buckets, grow bags, logs, and wood-chip beds, plus the wild mushrooms worth learning before you pick. Field marks and growing steps.",
    description:
      "Guides for grow kits and foraging, including how to forage hen of the woods, identify chanterelles and morels, and recognize the death cap.",
    seoTitle: "Grow and forage hen of the woods",
  },
  {
    name: "Kitchen",
    slug: "kitchen",
    intro:
      "Weeknight pans and a long simmer. Recipes for oyster, shiitake, and morel, and a closer look at ergothioneine.",
    description:
      "Kitchen guides from the journal, including seared oyster mushrooms, shiitake soup with mustard greens, wild morel risotto, and ergothioneine.",
  },
  {
    name: "Mind & Consciousness",
    slug: "mind-and-consciousness",
    intro:
      "Supervised trials, a learning-window study, and a lab look at neurons. Each piece says how far the finding goes.",
    description:
      "Journal pieces on supervised depression trials, a learning-window study, and a lab look at neurons. Each piece says how far the finding goes.",
  },
  {
    name: "Books",
    slug: "books",
    intro:
      "Reader's notes on the mushroom books we keep handing people, starting with Merlin Sheldrake's Entangled Life.",
    description:
      "Reader's guides to the mushroom books we keep on our shelf, starting with Merlin Sheldrake's Entangled Life and the notes we kept while reading.",
  },
] as const;

export type Topic = (typeof topics)[number];

export function topicByName(name: string): Topic | undefined {
  return topics.find((topic) => topic.name === name);
}

export function topicHref(slug: string): string {
  return `/journal/topics/${slug}/`;
}

export function topicSeoTitle(topic: Topic): string | undefined {
  return "seoTitle" in topic ? topic.seoTitle : undefined;
}
