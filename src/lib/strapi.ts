import type { WritingPost } from "@/data/writing";

const STRAPI_URL = (process.env.STRAPI_URL ?? "https://strapi.neha-m.design").replace(
  /\/$/,
  "",
);

interface StrapiMedia {
  url?: string | null;
  alternativeText?: string | null;
}

interface StrapiWriting {
  id?: number;
  documentId?: string;
  title?: string | null;
  description?: string | null;
  slug?: string | null;
  externalUrl?: string | null;
  source?: string | null;
  publishedOn?: string | null;
  tags?: unknown;
  cover?: StrapiMedia | null;
}

interface StrapiCollectionResponse {
  data?: StrapiWriting[];
}

function mediaUrl(url: string | null | undefined) {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${STRAPI_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return undefined;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function tags(value: unknown) {
  if (!Array.isArray(value)) return undefined;
  const normalized = value.filter((tag): tag is string => typeof tag === "string");
  return normalized.length ? normalized : undefined;
}

export async function getWritingPosts(): Promise<WritingPost[]> {
  const query = new URLSearchParams({
    "pagination[pageSize]": "100",
    populate: "cover",
    "sort[0]": "publishedOn:desc",
    "sort[1]": "publishedAt:asc",
  });

  const response = await fetch(`${STRAPI_URL}/api/articles?${query.toString()}`, {
    next: {
      revalidate: 60,
      tags: ["writing"],
    },
  });

  if (!response.ok) {
    throw new Error(`Strapi writings request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as StrapiCollectionResponse;

  return (payload.data ?? []).flatMap((article) => {
    if (!article.title || !article.slug || !article.externalUrl) {
      return [];
    }

    return [
      {
        id: article.documentId ?? article.slug,
        title: article.title,
        excerpt: article.description ?? "",
        source: article.source ?? "LinkedIn",
        date: formatDate(article.publishedOn),
        tags: tags(article.tags),
        url: article.externalUrl,
        cover: mediaUrl(article.cover?.url),
        coverAlt: article.cover?.alternativeText ?? `Cover art for ${article.title}`,
      },
    ];
  });
}
