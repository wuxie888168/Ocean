import type { MemberLevel } from "@prisma/client";
import { MASK } from "./constants";

export type Viewer = {
  memberId?: string | null;
  level?: MemberLevel | null;
  status?: string | null;
} | null;

export function isActiveMember(viewer: Viewer) {
  return !!viewer?.memberId && viewer.status !== "DISABLED";
}

export function canSeeContact(viewer: Viewer) {
  if (!isActiveMember(viewer)) return false;
  return viewer?.level === "INTERMEDIATE" || viewer?.level === "VIP";
}

export function canSeePrice(viewer: Viewer) {
  if (!isActiveMember(viewer)) return false;
  return viewer?.level === "VIP";
}

export function canSeeIdentity(viewer: Viewer) {
  return canSeePrice(viewer);
}

export function maskText(value: string | null | undefined, visible: boolean) {
  if (visible) return value || "-";
  return MASK;
}

export function maskPrice(
  amount: number | null | undefined,
  currency: string | null | undefined,
  visible: boolean,
) {
  if (!visible) return MASK;
  if (amount == null) return "Negotiable";
  return `${currency || "USD"} ${amount.toLocaleString("en-US")}`;
}

export function formatDimensions(loa?: number | null, beam?: number | null, depth?: number | null) {
  if (loa == null && beam == null && depth == null) return "-";
  return `${loa ?? "-"}×${beam ?? "-"}×${depth ?? "-"}`;
}

export function formatBuildDate(year?: number | null, month?: number | null) {
  if (!year) return "-";
  return month ? `${year}.${String(month).padStart(2, "0")}` : String(year);
}
