import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import {
  getAdSettings,
  getHomepageSettings,
  getI18nSettings,
  getMemberAccess,
  getSiteSettings,
  saveSetting,
} from "@/lib/settings";

export async function GET(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const key = request.nextUrl.searchParams.get("key") || "site";
  if (["homepage", "ads"].includes(key) && !["ADMINISTRATOR", "EDITOR"].includes(session.role)) return fail("Forbidden", 403);
  if (["site", "i18n", "memberAccess"].includes(key) && session.role !== "ADMINISTRATOR") {
    return fail("Forbidden", 403);
  }
  if (key === "site") return ok(await getSiteSettings());
  if (key === "homepage") return ok(await getHomepageSettings());
  if (key === "i18n") return ok(await getI18nSettings());
  if (key === "memberAccess") return ok(await getMemberAccess());
  if (key === "ads") return ok(await getAdSettings());
  return fail("Unknown setting key");
}

export async function PUT(request: Request) {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<{ key?: string; value?: unknown }>(request);
  if (!body.key || body.value === undefined) return fail("Key and value are required");
  if (["homepage", "ads"].includes(body.key) && !["ADMINISTRATOR", "EDITOR"].includes(session.role)) {
    return fail("Forbidden", 403);
  }
  if (["site", "i18n", "memberAccess"].includes(body.key) && session.role !== "ADMINISTRATOR") {
    return fail("Forbidden", 403);
  }
  await saveSetting(body.key, body.value);
  return ok({ saved: true });
}
