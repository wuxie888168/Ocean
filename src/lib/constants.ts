import type { ContentType, Role } from "@prisma/client";

export const LOCALES = ["EN", "CN", "TL"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_TO_CODE: Record<Locale, string> = {
  EN: "en",
  CN: "zh-CN",
  TL: "tl",
};

export const CONTENT_PATH: Record<ContentType, string> = {
  NEWS: "news",
  PAGE: "pages",
  CONFERENCE: "conference",
};

export const ADMIN_COOKIE = "om_admin";
export const MEMBER_COOKIE = "om_member";
export const LANG_COOKIE = "om_lang";

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
export const CODE_TTL_SECONDS = 60 * 10;
export const CODE_RATE_SECONDS = 60;
export const PAGE_SIZE = 20;
export const MASK = "***";

export const ROLE_MENUS: Record<Role, string[]> = {
  ADMINISTRATOR: [
    "dashboard",
    "settings",
    "homepage",
    "listings",
    "purchases",
    "newbuilding",
    "deals",
    "auctions",
    "services",
    "news",
    "conference",
    "pages",
    "media",
    "inquiries",
    "members",
    "kyc",
    "ads",
    "i18n",
    "users",
    "member-access",
  ],
  EDITOR: [
    "dashboard",
    "homepage",
    "listings",
    "purchases",
    "newbuilding",
    "deals",
    "auctions",
    "services",
    "news",
    "conference",
    "pages",
    "media",
    "ads",
  ],
  CUSTOMER_SERVICE: ["dashboard", "inquiries", "members", "kyc", "services"],
};

export function canAccess(role: Role, menu: string) {
  return ROLE_MENUS[role].includes(menu);
}

export const CLASS_SOCIETIES = [
  "CCS",
  "ZC",
  "ABS",
  "BV",
  "DNV",
  "LR",
  "NK",
  "KR",
  "RINA",
  "IRS",
  "ICS",
  "IACS",
  "OTHER",
];

export const FLAGS = [
  "China",
  "Hong Kong",
  "Panama",
  "Liberia",
  "Marshall Islands",
  "Singapore",
  "Philippines",
  "Convenient flag",
  "Others",
];

export const BUILD_PLACES = ["China", "Japan", "South Korea", "Philippines", "Others", "Unlimited"];

export const NAV_AREAS = ["A1", "A1+A2", "A1+A2+A3", "Unlimited"];
