import { cookies } from "next/headers";
import { LANG_COOKIE } from "@/lib/constants";
import { isLocale } from "@/lib/i18n";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson<{ locale?: string }>(request);
  if (!isLocale(body.locale)) return fail("Unsupported locale");
  (await cookies()).set(LANG_COOKIE, body.locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  return ok({ locale: body.locale });
}
