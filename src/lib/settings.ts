import { prisma } from "./prisma";
import { getRedis } from "./redis";

export type SiteSettings = {
  siteName: string;
  brandEn: string;
  subtitle: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  seoTitle: string;
  about: string;
};

export type HomepageSettings = {
  bannerTitle: string;
  bannerSubtitle: string;
  buttonText: string;
  buttonLink: string;
  contactBlock: string;
};

export type I18nSettings = {
  defaultLocale: "EN" | "CN" | "TL";
  fallbackNotice: boolean;
};

export type MemberAccessSettings = {
  memberLoginEnabled: boolean;
  registerEnabled: boolean;
  emailCodeEnabled: boolean;
  forceLogin: boolean;
  guestViewShips: boolean;
  guestInquiry: boolean;
};

export type AdSettings = {
  homeBanner: string;
  homeBannerLink: string;
  listBanner: string;
  listBannerLink: string;
};

export const defaultSite: SiteSettings = {
  siteName: "Ocean Marine",
  brandEn: "Ocean Marine",
  subtitle: "Global Ship S&P Platform",
  email: "sales@oceanmarine.example",
  phone: "+63 2 8000 1234",
  whatsapp: "+63 917 000 0000",
  address: "Manila, Philippines",
  seoTitle: "Ocean Marine | Ship Sale, Purchase and Newbuilding",
  about:
    "Ocean Marine is a ship sale and purchase platform for second-hand vessels, newbuildings, bidding and related marine services.",
};

export const defaultHomepage: HomepageSettings = {
  bannerTitle: "Find the right ship. Close the deal.",
  bannerSubtitle: "Sale · Purchase · Newbuilding · Bidding · Services",
  buttonText: "Search ships",
  buttonLink: "/sale",
  contactBlock: "Manila · Email · WhatsApp",
};

export const defaultI18n: I18nSettings = {
  defaultLocale: "EN",
  fallbackNotice: true,
};

export const defaultMemberAccess: MemberAccessSettings = {
  memberLoginEnabled: true,
  registerEnabled: true,
  emailCodeEnabled: true,
  forceLogin: false,
  guestViewShips: true,
  guestInquiry: true,
};

export const defaultAds: AdSettings = {
  homeBanner: "",
  homeBannerLink: "",
  listBanner: "",
  listBannerLink: "",
};

async function readSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = await prisma.setting.findUnique({ where: { key } });
    if (!row) return fallback;
    return { ...fallback, ...JSON.parse(row.value) } as T;
  } catch {
    return fallback;
  }
}

export async function getSiteSettings() {
  return readSetting("site", defaultSite);
}
export async function getHomepageSettings() {
  return readSetting("homepage", defaultHomepage);
}
export async function getI18nSettings() {
  return readSetting("i18n", defaultI18n);
}
export async function getMemberAccess() {
  return readSetting("memberAccess", defaultMemberAccess);
}
export async function getAdSettings() {
  return readSetting("ads", defaultAds);
}

export async function saveSetting(key: string, value: unknown) {
  await prisma.setting.upsert({
    where: { key },
    update: { value: JSON.stringify(value) },
    create: { key, value: JSON.stringify(value) },
  });
  await invalidatePublicCache();
}

export async function invalidatePublicCache() {
  try {
    const redis = getRedis();
    const keys = await redis.keys("cache:*");
    if (keys.length) await redis.del(...keys);
  } catch {
    // cache is optional
  }
}

export async function cached<T>(key: string, ttl: number, loader: () => Promise<T>): Promise<T> {
  try {
    const redis = getRedis();
    const hit = await redis.get(key);
    if (hit) {
      try {
        return JSON.parse(hit) as T;
      } catch {
        // ignore broken cache
      }
    }
    const data = await loader();
    await redis.set(key, JSON.stringify(data), "EX", ttl);
    return data;
  } catch {
    return loader();
  }
}
