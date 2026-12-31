import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ base: "./src/content/articles", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    seoDescription: z.string().optional(),
    date: z.coerce.date(),
    order: z.number(),
    category: z.string(),
    hero: z.string(),
    heroAlt: z.string(),
    pinImage: z.string().optional(),
    picks: z
      .array(
        z.object({
          name: z.string(),
          href: z.string(),
          why: z.string(),
          skip: z.string(),
        }),
      )
      .optional(),
  }),
});

const reading = defineCollection({
  loader: glob({ base: "./src/content/reading", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.string(),
    sectionIntro: z.string().optional(),
    authorLine: z.string(),
    ourTake: z.string(),
    amazon: z.string(),
    cover: z.string(),
    coverAlt: z.string(),
    order: z.number(),
  }),
});

const pages = defineCollection({
  loader: glob({ base: "./src/content/pages", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    headline: z.string().optional(),
    description: z.string(),
    hero: z.string().optional(),
    heroAlt: z.string().optional(),
    closing: z.string().optional(),
    eyebrow: z.string().optional(),
    lede: z.string().optional(),
    forestImage: z.string().optional(),
    forestAlt: z.string().optional(),
    videoEmbed: z.string().optional(),
    videoTitle: z.string().optional(),
    videoThanks: z.string().optional(),
    videoChannelUrl: z.string().optional(),
    videoChannelLabel: z.string().optional(),
    codeEyebrow: z.string().optional(),
    codeTitle: z.string().optional(),
    codeBody: z.string().optional(),
    ratings: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
    codeClose: z.string().optional(),
    codeSignoff: z.string().optional(),
    journalEyebrow: z.string().optional(),
    journalTitle: z.string().optional(),
    journalLede: z.string().optional(),
    journalImage: z.string().optional(),
    journalImageAlt: z.string().optional(),
    offeringsEyebrow: z.string().optional(),
    offeringsTitle: z.string().optional(),
    offeringsLede: z.string().optional(),
    offeringsPicks: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
    offeringsLinkLabel: z.string().optional(),
    offeringsNote: z.string().optional(),
    offeringsImage: z.string().optional(),
    offeringsImageAlt: z.string().optional(),
    guidesEyebrow: z.string().optional(),
    guidesTitle: z.string().optional(),
    guidesLede: z.string().optional(),
    guidesLinks: z
      .array(z.object({ title: z.string(), href: z.string(), text: z.string() }))
      .optional(),
    newsletterImage: z.string().optional(),
    newsletterImageAlt: z.string().optional(),
    photoCredits: z.string().optional(),
  }),
});

export const collections = { articles, reading, pages };
