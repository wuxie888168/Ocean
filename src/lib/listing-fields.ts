import type { Locale } from "./constants";

export type Option = { value: string; en: string; zh: string };

export const CLASS_OPTIONS: Option[] = [
  "ZC", "CCS", "ABS", "BV", "DNV", "KR", "LR", "NK", "RINA", "RS", "IRS", "IACS", "GL", "OTHER",
].map((value) => ({ value, en: value === "OTHER" ? "Others" : value, zh: value === "OTHER" ? "其他" : value }));

export const PLACE_OPTIONS: Option[] = [
  ["China", "China", "中国"],
  ["Japan", "Japan", "日本"],
  ["South Korea", "South Korea", "韩国"],
  ["Philippines", "Philippines", "菲律宾"],
  ["Singapore", "Singapore", "新加坡"],
  ["Vietnam", "Vietnam", "越南"],
  ["Germany", "Germany", "德国"],
  ["Netherlands", "Netherlands", "荷兰"],
  ["Poland", "Poland", "波兰"],
  ["Turkey", "Turkey", "土耳其"],
  ["USA", "USA", "美国"],
  ["Unlimited", "Unlimited", "不限"],
  ["Others", "Others", "其他"],
].map(([value, en, zh]) => ({ value, en, zh }));

export const FLAG_OPTIONS: Option[] = [
  ["China", "China", "中国"],
  ["Hong Kong", "Hong Kong", "香港"],
  ["Panama", "Panama", "巴拿马"],
  ["Liberia", "Liberia", "利比里亚"],
  ["Marshall Islands", "Marshall Islands", "马绍尔群岛"],
  ["Singapore", "Singapore", "新加坡"],
  ["Philippines", "Philippines", "菲律宾"],
  ["Malta", "Malta", "马耳他"],
  ["Bahamas", "Bahamas", "巴哈马"],
  ["Convenient flag", "Convenient flag", "方便旗"],
  ["Others", "Others", "其他"],
].map(([value, en, zh]) => ({ value, en, zh }));

export const AREA_OPTIONS: Option[] = [
  ["A1", "A1", "A1"],
  ["A1+A2", "A1+A2", "A1+A2"],
  ["A1+A2+A3", "A1+A2+A3", "A1+A2+A3"],
  ["Unlimited", "Unlimited", "不限"],
].map(([value, en, zh]) => ({ value, en, zh }));

export const CURRENCY_OPTIONS = [
  { value: "CNY", en: "CNY", zh: "人民币" },
  { value: "USD", en: "USD", zh: "美元" },
] as const;

export const PUBLISH_ROLES = [
  { value: "SHIPOWNER", en: "Shipowner", zh: "船东" },
  { value: "BROKER", en: "Broker", zh: "经纪人" },
  { value: "AGENCY", en: "Agency", zh: "经纪公司" },
  { value: "TRADING", en: "Trading Company", zh: "贸易公司" },
  { value: "FINANCE", en: "Financial Institution", zh: "金融公司" },
  { value: "SHIPYARD", en: "Shipyard", zh: "船厂" },
  { value: "IMPORT_EXPORT", en: "Import & Export Company", zh: "进出口公司" },
  { value: "DESIGN", en: "Design Company", zh: "设计公司" },
] as const;

export const CERT_SLOTS = [
  { key: "registry", flag: "hasClassCert", required: true },
  { key: "nationality", flag: "hasNationality", required: false },
  { key: "ga", flag: "hasGa", required: false },
  { key: "equipment", flag: "hasEquipmentList", required: false },
  { key: "ownership", flag: "hasOwnership", required: false },
] as const;

export const VIDEO_SLOTS = ["whole", "appearance", "deck", "accommodation", "engine"] as const;

export type ExtraField = {
  key: string;
  required?: boolean;
  kind?: "text" | "number" | "radio";
  unit?: string;
  options?: Array<{ value: string; en: string; zh: string }>;
  parents?: string[];
};

export const EXTRA_FIELDS: ExtraField[] = [
  { key: "holdCount", kind: "number", parents: ["dry-cargo", "reefer-group"] },
  { key: "hatchLength", kind: "number", unit: "m", parents: ["dry-cargo"] },
  { key: "hatchWidth", kind: "number", unit: "m", parents: ["dry-cargo"] },
  { key: "holdCapacity", kind: "number", unit: "m³", parents: ["dry-cargo", "tanker", "sand-carrier"] },
  { key: "teu", kind: "number", parents: ["dry-cargo"] },
  { key: "mainEngineBrand", required: true },
  { key: "mainEngineModel" },
  { key: "mainEnginePower", required: true, kind: "number", unit: "kW" },
  { key: "mainEngineRpm", kind: "number", unit: "rpm" },
  { key: "speed", kind: "number", unit: "kn" },
  { key: "auxCount", kind: "number" },
  { key: "auxBrand" },
  { key: "auxPower", kind: "number", unit: "kW" },
  { key: "fuelConsumption", kind: "number", unit: "t/day" },
  {
    key: "mainEngineCount",
    required: true,
    kind: "radio",
    options: [
      { value: "SINGLE", en: "Single", zh: "单机" },
      { value: "TWIN", en: "Twin", zh: "双机" },
    ],
  },
  {
    key: "crane",
    kind: "radio",
    parents: ["dry-cargo", "barge"],
    options: [
      { value: "YES", en: "Yes", zh: "有" },
      { value: "NO", en: "No", zh: "无" },
    ],
  },
  {
    key: "hullStructure",
    kind: "radio",
    parents: ["dry-cargo", "tanker"],
    options: [
      { value: "DOUBLE", en: "Double bottom / double hull", zh: "双底双壳" },
      { value: "SINGLE", en: "Double bottom / single hull", zh: "双底单壳" },
    ],
  },
  {
    key: "hatchCover",
    kind: "radio",
    parents: ["dry-cargo"],
    options: [
      { value: "FOLDING", en: "Hydraulic folding", zh: "液压折叠式" },
      { value: "ZIPPER", en: "Zipper", zh: "拉链式" },
      { value: "LIFT", en: "Lift-away", zh: "吊离式" },
    ],
  },
  {
    key: "noxTier",
    kind: "radio",
    options: [
      { value: "TIER1", en: "Tier I", zh: "Tier I" },
      { value: "TIER2", en: "Tier II", zh: "Tier II" },
      { value: "TIER3", en: "Tier III", zh: "Tier III" },
    ],
  },
  { key: "bollardPull", kind: "number", unit: "t", parents: ["tug", "offshore"] },
  { key: "passengerCapacity", kind: "number", parents: ["passenger"] },
  { key: "hopperCapacity", kind: "number", unit: "m³", parents: ["dredger"] },
];

export function optionLabel(option: Option, locale: Locale) {
  return locale === "CN" ? option.zh : option.en;
}

export function extraFieldsFor(parentSlug?: string | null) {
  return EXTRA_FIELDS.filter((field) => !field.parents || (parentSlug && field.parents.includes(parentSlug)));
}

export function mapPosterRole(role: string) {
  if (role === "SHIPOWNER" || role === "AGENCY" || role === "BROKER" || role === "TRADING") return role;
  return "OTHER";
}
