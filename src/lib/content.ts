import type { Content, ContentTranslation, ContentType } from "@prisma/client";
import { prisma } from "./prisma";
import { LOCALE_TO_CODE, type Locale } from "./constants";
import { cached } from "./settings";

export type LocalizedContent = Content & {
  translations: ContentTranslation[];
  locale: Locale;
  missingTranslation: boolean;
  displayName: string;
  displaySubtitle: string;
  displayDescription: string;
  displaySpec: string;
  displayPrice: string;
};

export function localizeContent(
  item: Content & { translations: ContentTranslation[] },
  locale: Locale,
): LocalizedContent {
  const code = LOCALE_TO_CODE[locale];
  const translation = item.translations.find((row) => row.locale === code);
  const missing = locale !== "EN" && !translation;
  return {
    ...item,
    locale,
    missingTranslation: missing,
    displayName: translation?.name || item.name,
    displaySubtitle: translation?.subtitle || item.subtitle,
    displayDescription: translation?.description || item.description,
    displaySpec: translation?.spec || item.spec,
    displayPrice: translation?.priceLabel || item.priceLabel,
  };
}

export async function listPublished(type: ContentType, locale: Locale) {
  return cached(`cache:list:${type}:${locale}`, 60, async () => {
    try {
      const rows = await prisma.content.findMany({
        where: { type, status: "PUBLISHED" },
        include: { translations: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return rows.map((row) => localizeContent(row, locale));
    } catch {
      return [];
    }
  });
}

export async function getPublishedBySlug(slug: string, locale: Locale) {
  const row = await prisma.content.findUnique({
    where: { slug },
    include: { translations: true },
  });
  if (!row || row.status !== "PUBLISHED") return null;
  return localizeContent(row, locale);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}
