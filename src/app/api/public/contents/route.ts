import { NextRequest } from "next/server";
import type { ContentType } from "@prisma/client";
import { getMemberSession } from "@/lib/auth";
import { listPublished } from "@/lib/content";
import { getLocale } from "@/lib/i18n";
import { fail, ok } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

const TYPES: ContentType[] = ["SHIP", "SERVICE", "PRODUCT", "CASE", "NEWS"];

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") as ContentType | null;
  if (!type || !TYPES.includes(type)) return fail("Invalid content type");
  const access = await getMemberAccess();
  const member = await getMemberSession();
  if (access.forceLogin && !member) return fail("Login required", 401);
  if (type === "SHIP" && !access.guestViewShips && !member) return fail("Login required", 401);
  if (type === "PRODUCT" && !access.guestViewProducts && !member) return fail("Login required", 401);
  const locale = await getLocale();
  return ok(await listPublished(type, locale));
}
