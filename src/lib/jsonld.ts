import type { Article } from "./content";
import { recipes } from "./recipes";
import { shopUrl } from "../config/shop";
import { profiles, site } from "../site";
import { topicByName, topicHref, type Topic } from "./topics";

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function author() {
  return {
    "@type": "Organization",
    name: site.name,
    url: site.url,
  };
}

function publisher() {
  return {
    ...author(),
    logo: {
      "@type": "ImageObject",
      url: new URL("/images/logo.jpg", site.url).href,
    },
  };
}

export function breadcrumb(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function crumbsJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb(items)],
  };
}

export function homeUrl(): string {
  return new URL("/", site.url).href;
}

function organizationId(): string {
  return `${homeUrl()}#organization`;
}

function websiteId(): string {
  return `${homeUrl()}#website`;
}

/** Site-wide brand entities. Page graphs should reference these by @id. */
export function siteJsonLd() {
  const url = homeUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId(),
        name: site.name,
        url,
        logo: new URL("/images/logo.jpg", site.url).href,
        sameAs: [profiles.x, profiles.pinterest, profiles.facebook, shopUrl],
      },
      {
        "@type": "WebSite",
        "@id": websiteId(),
        name: site.name,
        url,
        publisher: { "@id": organizationId() },
      },
    ],
  };
}

export function articleJsonLd(article: Article) {
  const url = new URL(`/journal/${article.id}`, site.url).href;
  const topic = topicByName(article.data.category);
  const crumbs = [
    { name: "Home", url: homeUrl() },
    { name: "Journal", url: new URL("/journal", site.url).href },
  ];
  if (topic) crumbs.push({ name: topic.name, url: new URL(topicHref(topic.slug), site.url).href });
  crumbs.push({ name: article.data.title, url });

  const summary = article.data.seoDescription || article.data.description;
  const image = new URL(article.data.hero, site.url).href;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: article.data.title,
      description: summary,
      image,
      author: author(),
      publisher: publisher(),
      datePublished: isoDate(article.data.date),
      mainEntityOfPage: url,
    },
    breadcrumb(crumbs),
  ];

  const recipe = recipes[article.id];
  if (recipe) {
    graph.push({
      "@type": "Recipe",
      name: article.data.title,
      description: summary,
      image,
      author: author(),
      datePublished: isoDate(article.data.date),
      recipeYield: recipe.yield,
      totalTime: recipe.totalTime,
      recipeIngredient: recipe.ingredients,
      recipeInstructions: recipe.steps.map((text) => ({
        "@type": "HowToStep",
        text,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function topicJsonLd(topic: Topic, articles: Article[]) {
  const url = new URL(topicHref(topic.slug), site.url).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: topic.name,
        description: topic.description,
        url,
        isPartOf: { "@id": websiteId() },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: articles.map((article, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: article.data.title,
            url: new URL(`/journal/${article.id}`, site.url).href,
          })),
        },
      },
      breadcrumb([
        { name: "Home", url: homeUrl() },
        { name: "Journal", url: new URL("/journal", site.url).href },
        { name: topic.name, url },
      ]),
    ],
  };
}
