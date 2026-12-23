import { NextRequest } from "next/server";
import type { ContentType } from "@prisma/client";
import { listPublished } from "@/lib/content";
import { getLocale } from "@/lib/i18n";
import { fail, ok } from "@/lib/http";

const TYPES: ContentType[] = ["NEWS", "PAGE", "CONFERENCE"];

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") as ContentType | null;
  if (!type || !TYPES.includes(type)) return fail("Invalid content type");
  const locale = await getLocale();
  return ok(await listPublished(type, locale));
}
