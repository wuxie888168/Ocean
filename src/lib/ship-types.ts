export const SHIP_TYPE_SEED: Array<{
  code: string;
  slug: string;
  nameEn: string;
  nameZh: string;
  nameTl: string;
  children: Array<{ code: string; slug: string; nameEn: string; nameZh: string; nameTl: string }>;
}> = [
  {
    code: "DRY",
    slug: "dry-cargo",
    nameEn: "Dry Cargo",
    nameZh: "干散货船",
    nameTl: "Dry Cargo",
    children: [
      { code: "BULK", slug: "bulk-carrier", nameEn: "Bulk Carrier", nameZh: "散货船", nameTl: "Bulk Carrier" },
      { code: "GC", slug: "general-cargo", nameEn: "General Cargo Ship", nameZh: "杂货船", nameTl: "General Cargo" },
      { code: "CONT", slug: "container-ship", nameEn: "Container Ship", nameZh: "集装箱船", nameTl: "Container Ship" },
      { code: "MPP", slug: "mpp", nameEn: "MPP", nameZh: "多用途船", nameTl: "MPP" },
      { code: "RORO", slug: "roro", nameEn: "RORO", nameZh: "滚装船", nameTl: "RORO" },
      { code: "GDC", slug: "general-dry-cargo", nameEn: "General Dry Cargo Ship", nameZh: "一般干货船", nameTl: "General Dry Cargo" },
    ],
  },
  {
    code: "TANKER",
    slug: "tanker",
    nameEn: "Tanker",
    nameZh: "液货船",
    nameTl: "Tanker",
    children: [
      { code: "PRODUCT", slug: "product-tanker", nameEn: "Product Oil Tanker", nameZh: "成品油船", nameTl: "Product Tanker" },
      { code: "CRUDE", slug: "crude-tanker", nameEn: "Crude Oil Tanker", nameZh: "原油船", nameTl: "Crude Tanker" },
      { code: "CHEM", slug: "chemical-tanker", nameEn: "Chemical Tanker", nameZh: "化学品船", nameTl: "Chemical Tanker" },
      { code: "LNG", slug: "lng", nameEn: "LNG Carrier", nameZh: "液化天然气船", nameTl: "LNG" },
      { code: "LPG", slug: "lpg", nameEn: "LPG Carrier", nameZh: "液化石油气船", nameTl: "LPG" },
      { code: "BUNKER", slug: "bunkering-ship", nameEn: "Bunkering Ship", nameZh: "加油船", nameTl: "Bunkering Ship" },
    ],
  },
  {
    code: "DREDGER",
    slug: "dredger",
    nameEn: "Dredger",
    nameZh: "挖泥船",
    nameTl: "Dredger",
    children: [
      { code: "GRAB", slug: "grab-dredger", nameEn: "Grab Dredger", nameZh: "抓斗挖泥船", nameTl: "Grab Dredger" },
      { code: "CSD", slug: "cutter-suction", nameEn: "Cutter Suction Dredger", nameZh: "绞吸挖泥船", nameTl: "CSD" },
      { code: "TSHD", slug: "tshd", nameEn: "TSHD", nameZh: "耙吸挖泥船", nameTl: "TSHD" },
    ],
  },
  {
    code: "REEFER",
    slug: "reefer-group",
    nameEn: "Reefer",
    nameZh: "冷藏船",
    nameTl: "Reefer",
    children: [{ code: "REEFER-SHIP", slug: "reefer", nameEn: "Reefer", nameZh: "冷藏船", nameTl: "Reefer" }],
  },
  {
    code: "CRANE",
    slug: "floating-crane",
    nameEn: "Floating Crane",
    nameZh: "浮吊",
    nameTl: "Floating Crane",
    children: [
      { code: "FCRANE", slug: "revolving-crane", nameEn: "Fully Revolving Floating Crane", nameZh: "全回转浮吊", nameTl: "Floating Crane" },
    ],
  },
  {
    code: "DOCK",
    slug: "floating-dock-group",
    nameEn: "Floating Dock",
    nameZh: "浮船坞",
    nameTl: "Floating Dock",
    children: [{ code: "FDOCK", slug: "floating-dock", nameEn: "Floating Dock", nameZh: "浮船坞", nameTl: "Floating Dock" }],
  },
  {
    code: "BARGE",
    slug: "barge",
    nameEn: "Barge",
    nameZh: "驳船",
    nameTl: "Barge",
    children: [
      { code: "DECKBARGE", slug: "deck-barge", nameEn: "Deck Barge / LCT", nameZh: "甲板货驳", nameTl: "Deck Barge" },
      { code: "SPLIT", slug: "split-hopper", nameEn: "Split Hopper Barge", nameZh: "开体泥驳", nameTl: "Split Hopper" },
      { code: "NOPROP", slug: "non-propelled-barge", nameEn: "Non-self-propelled deck barge", nameZh: "无动力驳船", nameTl: "Deck Barge" },
    ],
  },
  {
    code: "OFFSHORE",
    slug: "offshore",
    nameEn: "Offshore",
    nameZh: "海工服务船",
    nameTl: "Offshore",
    children: [
      { code: "AHTS", slug: "ahts", nameEn: "AHTS", nameZh: "三用拖轮", nameTl: "AHTS" },
      { code: "PSV", slug: "psv", nameEn: "PSV", nameZh: "平台供应船", nameTl: "PSV" },
      { code: "ACCOM", slug: "accommodation-barge", nameEn: "Accommodation Barge", nameZh: "居住驳", nameTl: "Accommodation Barge" },
    ],
  },
  {
    code: "TUG",
    slug: "tug",
    nameEn: "Tug",
    nameZh: "拖轮",
    nameTl: "Tug",
    children: [
      { code: "HTUG", slug: "harbor-tug", nameEn: "Harbor Tug", nameZh: "港作拖轮", nameTl: "Harbor Tug" },
      { code: "OTUG", slug: "ocean-tug", nameEn: "Ocean-going Tug", nameZh: "远洋拖轮", nameTl: "Ocean Tug" },
      { code: "CTUG", slug: "coastal-tug", nameEn: "Coastal Tug", nameZh: "沿海拖轮", nameTl: "Coastal Tug" },
    ],
  },
  {
    code: "PASSENGER",
    slug: "passenger",
    nameEn: "Passenger Ship",
    nameZh: "客船",
    nameTl: "Passenger Ship",
    children: [
      { code: "PAX", slug: "passenger-ship", nameEn: "Passenger Ship", nameZh: "普通客船", nameTl: "Passenger Ship" },
      { code: "FERRY", slug: "ferry", nameEn: "Ro-Pax / Ferry", nameZh: "客滚船", nameTl: "Ferry" },
    ],
  },
  {
    code: "SAND",
    slug: "sand-carrier",
    nameEn: "Sand Carrier",
    nameZh: "沙船",
    nameTl: "Sand Carrier",
    children: [
      { code: "SANDSHIP", slug: "sand-ship", nameEn: "Sand Carrier", nameZh: "吸砂船", nameTl: "Sand Carrier" },
    ],
  },
  {
    code: "SCRAP",
    slug: "scrap-group",
    nameEn: "Scrap Vessel",
    nameZh: "废钢船",
    nameTl: "Scrap Vessel",
    children: [{ code: "SCRAPSHIP", slug: "scrap", nameEn: "Scrap Vessel", nameZh: "废钢船", nameTl: "Scrap Vessel" }],
  },
  {
    code: "OTHER",
    slug: "other-types",
    nameEn: "Other Types",
    nameZh: "其他种类",
    nameTl: "Other Types",
    children: [
      { code: "FISH", slug: "fishing-boat", nameEn: "Fishing Boat", nameZh: "渔业船", nameTl: "Fishing Boat" },
      { code: "WIND", slug: "wind-farm", nameEn: "Wind Farm Vessel", nameZh: "风电运维船", nameTl: "Wind Farm Vessel" },
      { code: "RESEARCH", slug: "research-ship", nameEn: "Research Ship", nameZh: "海洋科考船", nameTl: "Research Ship" },
    ],
  },
];

export function shipTypeName(
  type: { nameEn: string; nameZh: string; nameTl: string },
  locale: "EN" | "CN" | "TL",
) {
  if (locale === "CN") return type.nameZh;
  if (locale === "TL") return type.nameTl;
  return type.nameEn;
}
