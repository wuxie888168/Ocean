import type { ContentType, Role } from "@prisma/client";

export const LOCALES = ["EN", "CN", "TL"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_TO_CODE: Record<Locale, string> = {
  EN: "en",
  CN: "zh-CN",
  TL: "tl",
};

export const CONTENT_PATH: Record<ContentType, string> = {
  SHIP: "ships",
  SERVICE: "services",
  PRODUCT: "products",
  CASE: "projects",
  NEWS: "news",
};

export const PATH_TO_TYPE: Record<string, ContentType> = {
  ships: "SHIP",
  services: "SERVICE",
  products: "PRODUCT",
  projects: "CASE",
  news: "NEWS",
};

export const ADMIN_COOKIE = "om_admin";
export const MEMBER_COOKIE = "om_member";
export const LANG_COOKIE = "om_lang";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
export const CODE_TTL_SECONDS = 60 * 10;
export const CODE_RATE_SECONDS = 60;

export const ROLE_MENUS: Record<Role, string[]> = {
  ADMINISTRATOR: [
    "dashboard",
    "settings",
    "homepage",
    "ships",
    "services",
    "products",
    "projects",
    "media",
    "news",
    "inquiries",
    "members",
    "i18n",
    "users",
    "member-access",
  ],
  EDITOR: ["dashboard", "homepage", "ships", "services", "products", "projects", "media", "news"],
  CUSTOMER_SERVICE: ["dashboard", "inquiries", "members"],
};

export function canAccess(role: Role, menu: string) {
  return ROLE_MENUS[role].includes(menu);
}
