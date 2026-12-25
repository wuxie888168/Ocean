export const LISTING_STATUSES = ["DRAFT", "PENDING", "PUBLISHED", "REJECTED", "SOLD", "DISABLED"] as const;
export const PURCHASE_STATUSES = ["DRAFT", "PENDING", "PUBLISHED", "REJECTED", "CLOSED", "DISABLED"] as const;
export const INQUIRY_STATUSES = ["NEW", "PROCESSING", "QUOTED", "NEGOTIATING", "COMPLETED", "CLOSED"] as const;
export const KYC_STATUSES = ["NONE", "PENDING", "APPROVED", "REJECTED"] as const;
export const MEMBER_STATUSES = ["ACTIVE", "DISABLED"] as const;
export const MEMBER_LEVELS = ["BASIC", "INTERMEDIATE", "VIP"] as const;
export const AUCTION_STATUSES = ["DRAFT", "PENDING", "OPEN", "CLOSED", "WON", "FAILED"] as const;
export const AUCTION_APP_STATUSES = ["PENDING", "DEPOSIT_CONFIRMED", "REJECTED"] as const;
export const PROVIDER_STATUSES = ["PENDING", "APPROVED", "REJECTED", "DISABLED"] as const;
export const SERVICE_APP_STATUSES = ["NEW", "PROCESSING", "COMPLETED", "CLOSED"] as const;
export const CONTENT_STATUSES = ["PUBLISHED", "DRAFT", "PENDING", "DISABLED"] as const;

const LISTING_FLOW: Record<string, string[]> = {
  DRAFT: ["PENDING", "DISABLED"],
  PENDING: ["PUBLISHED", "REJECTED", "DRAFT"],
  PUBLISHED: ["SOLD", "DISABLED", "PENDING"],
  REJECTED: ["PENDING", "DRAFT", "DISABLED"],
  SOLD: ["PUBLISHED", "DISABLED"],
  DISABLED: ["DRAFT", "PUBLISHED"],
};

const PURCHASE_FLOW: Record<string, string[]> = {
  DRAFT: ["PENDING", "DISABLED"],
  PENDING: ["PUBLISHED", "REJECTED", "DRAFT"],
  PUBLISHED: ["CLOSED", "DISABLED"],
  REJECTED: ["PENDING", "DRAFT", "DISABLED"],
  CLOSED: ["PUBLISHED", "DISABLED"],
  DISABLED: ["DRAFT", "PUBLISHED"],
};

const INQUIRY_FLOW: Record<string, string[]> = {
  NEW: ["PROCESSING", "CLOSED"],
  PROCESSING: ["QUOTED", "CLOSED"],
  QUOTED: ["NEGOTIATING", "CLOSED"],
  NEGOTIATING: ["COMPLETED", "CLOSED"],
  COMPLETED: ["CLOSED"],
  CLOSED: ["PROCESSING"],
};

const KYC_FLOW: Record<string, string[]> = {
  NONE: ["PENDING"],
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["REJECTED"],
  REJECTED: ["APPROVED", "PENDING"],
};

const MEMBER_FLOW: Record<string, string[]> = {
  ACTIVE: ["DISABLED"],
  DISABLED: ["ACTIVE"],
};

const AUCTION_FLOW: Record<string, string[]> = {
  DRAFT: ["PENDING", "OPEN"],
  PENDING: ["OPEN", "DRAFT"],
  OPEN: ["CLOSED"],
  CLOSED: ["WON", "FAILED", "OPEN"],
  WON: ["CLOSED"],
  FAILED: ["OPEN"],
};

const AUCTION_APP_FLOW: Record<string, string[]> = {
  PENDING: ["DEPOSIT_CONFIRMED", "REJECTED"],
  DEPOSIT_CONFIRMED: ["REJECTED"],
  REJECTED: ["PENDING", "DEPOSIT_CONFIRMED"],
};

const PROVIDER_FLOW: Record<string, string[]> = {
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["DISABLED"],
  REJECTED: ["PENDING", "APPROVED"],
  DISABLED: ["APPROVED"],
};

const SERVICE_APP_FLOW: Record<string, string[]> = {
  NEW: ["PROCESSING", "CLOSED"],
  PROCESSING: ["COMPLETED", "CLOSED"],
  COMPLETED: ["CLOSED"],
  CLOSED: ["PROCESSING"],
};

const CONTENT_FLOW: Record<string, string[]> = {
  DRAFT: ["PENDING", "PUBLISHED", "DISABLED"],
  PENDING: ["PUBLISHED", "DRAFT", "DISABLED"],
  PUBLISHED: ["DISABLED", "DRAFT"],
  DISABLED: ["DRAFT", "PUBLISHED"],
};

export const STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  PENDING: "待审核",
  PUBLISHED: "已发布",
  REJECTED: "已驳回",
  SOLD: "已售",
  DISABLED: "已停用",
  CLOSED: "已关闭",
  OPEN: "竞价中",
  WON: "已中标",
  FAILED: "流拍",
  NEW: "新询价",
  PROCESSING: "处理中",
  QUOTED: "已报价",
  NEGOTIATING: "洽谈中",
  COMPLETED: "已完成",
  NONE: "未提交",
  APPROVED: "已通过",
  ACTIVE: "正常",
  BASIC: "基础会员",
  INTERMEDIATE: "中级会员",
  VIP: "VIP 会员",
  DEPOSIT_CONFIRMED: "保证金已确认",
};

export const LISTING_STATUS_LABEL: Record<string, string> = {
  ...STATUS_LABEL,
  PUBLISHED: "在售",
  PENDING: "待审核",
};

export const PURCHASE_STATUS_LABEL: Record<string, string> = {
  ...STATUS_LABEL,
  PUBLISHED: "已发布",
  PENDING: "待审核",
};

export const INQUIRY_STATUS_LABEL: Record<string, string> = {
  NEW: "新询价",
  PROCESSING: "处理中",
  QUOTED: "已报价",
  NEGOTIATING: "洽谈中",
  COMPLETED: "已完成",
  CLOSED: "已关闭",
};

export const KYC_STATUS_LABEL: Record<string, string> = {
  NONE: "未提交",
  PENDING: "审核中",
  APPROVED: "已通过",
  REJECTED: "已驳回",
};

export const AUCTION_STATUS_LABEL: Record<string, string> = {
  DRAFT: "草稿",
  PENDING: "待开拍",
  OPEN: "竞价中",
  CLOSED: "已截止",
  WON: "已中标",
  FAILED: "流拍",
};

export const AUCTION_APP_STATUS_LABEL: Record<string, string> = {
  PENDING: "待确认保证金",
  DEPOSIT_CONFIRMED: "保证金已确认",
  REJECTED: "已拒绝",
};

export const PROVIDER_STATUS_LABEL: Record<string, string> = {
  PENDING: "待审核",
  APPROVED: "已通过",
  REJECTED: "已驳回",
  DISABLED: "已停用",
};

export const SERVICE_APP_STATUS_LABEL: Record<string, string> = {
  NEW: "新申请",
  PROCESSING: "处理中",
  COMPLETED: "已完成",
  CLOSED: "已关闭",
};

export const CONTENT_STATUS_LABEL: Record<string, string> = {
  PUBLISHED: "已发布",
  DRAFT: "草稿",
  PENDING: "待审核",
  DISABLED: "已停用",
};

export const ACTION_LABEL: Record<string, string> = {
  PENDING: "提交审核",
  PUBLISHED: "通过上架",
  REJECTED: "驳回",
  SOLD: "标记已售",
  DISABLED: "停用",
  DRAFT: "退回草稿",
  CLOSED: "关闭",
  OPEN: "开拍",
  WON: "确认中标",
  FAILED: "流拍",
  PROCESSING: "开始处理",
  QUOTED: "标记已报价",
  NEGOTIATING: "进入洽谈",
  COMPLETED: "标记完成",
  APPROVED: "通过",
  DEPOSIT_CONFIRMED: "确认保证金",
  ACTIVE: "启用",
};

function canTransit(flow: Record<string, string[]>, from: string, to: string) {
  if (from === to) return true;
  return flow[from]?.includes(to) ?? false;
}

export function nextStatuses(flow: Record<string, string[]>, from: string) {
  return flow[from] ?? [];
}

export function canTransitListing(from: string, to: string) {
  return canTransit(LISTING_FLOW, from, to);
}
export function nextListingStatuses(from: string) {
  return nextStatuses(LISTING_FLOW, from);
}

export function canTransitPurchase(from: string, to: string) {
  return canTransit(PURCHASE_FLOW, from, to);
}
export function nextPurchaseStatuses(from: string) {
  return nextStatuses(PURCHASE_FLOW, from);
}

export function canTransitInquiry(from: string, to: string) {
  return canTransit(INQUIRY_FLOW, from, to);
}
export function nextInquiryStatuses(from: string) {
  return nextStatuses(INQUIRY_FLOW, from);
}

export function canTransitKyc(from: string, to: string) {
  return canTransit(KYC_FLOW, from, to);
}
export function nextKycStatuses(from: string) {
  return nextStatuses(KYC_FLOW, from);
}

export function canTransitMember(from: string, to: string) {
  return canTransit(MEMBER_FLOW, from, to);
}
export function nextMemberStatuses(from: string) {
  return nextStatuses(MEMBER_FLOW, from);
}

export function canTransitAuction(from: string, to: string) {
  return canTransit(AUCTION_FLOW, from, to);
}
export function nextAuctionStatuses(from: string) {
  return nextStatuses(AUCTION_FLOW, from);
}

export function canTransitAuctionApp(from: string, to: string) {
  return canTransit(AUCTION_APP_FLOW, from, to);
}
export function nextAuctionAppStatuses(from: string) {
  return nextStatuses(AUCTION_APP_FLOW, from);
}

export function canTransitProvider(from: string, to: string) {
  return canTransit(PROVIDER_FLOW, from, to);
}
export function nextProviderStatuses(from: string) {
  return nextStatuses(PROVIDER_FLOW, from);
}

export function canTransitServiceApp(from: string, to: string) {
  return canTransit(SERVICE_APP_FLOW, from, to);
}
export function nextServiceAppStatuses(from: string) {
  return nextStatuses(SERVICE_APP_FLOW, from);
}

export function canTransitContent(from: string, to: string) {
  return canTransit(CONTENT_FLOW, from, to);
}
export function nextContentStatuses(from: string) {
  return nextStatuses(CONTENT_FLOW, from);
}

export function statusTone(status: string) {
  if (["PUBLISHED", "APPROVED", "ACTIVE", "COMPLETED", "WON", "DEPOSIT_CONFIRMED", "SOLD"].includes(status)) return "green";
  if (["PENDING", "NEW", "PROCESSING", "QUOTED", "NEGOTIATING", "OPEN", "DRAFT"].includes(status)) return "amber";
  if (["REJECTED", "DISABLED", "FAILED", "CLOSED"].includes(status)) return "red";
  return "";
}

export function listingActionLabel(from: string, to: string) {
  if (to === "PUBLISHED" && from === "PENDING") return "通过上架";
  if (to === "PUBLISHED" && from === "SOLD") return "重新上架";
  if (to === "PUBLISHED" && from === "DISABLED") return "重新上架";
  if (to === "PENDING" && from === "PUBLISHED") return "撤回审核";
  if (to === "PENDING" && from === "REJECTED") return "重新提交";
  return ACTION_LABEL[to] || to;
}

export function purchaseActionLabel(from: string, to: string) {
  if (to === "PUBLISHED" && from === "PENDING") return "通过发布";
  if (to === "PUBLISHED") return "重新发布";
  if (to === "CLOSED") return "关闭求购";
  return ACTION_LABEL[to] || to;
}
