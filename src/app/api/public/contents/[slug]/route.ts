import { getMemberSession } from "@/lib/auth";
import { getPublishedBySlug, listPublished } from "@/lib/content";
import { getLocale } from "@/lib/i18n";
import { fail, ok } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const locale = await getLocale();
  const item = await getPublishedBySlug(slug, locale);
  if (!item) return fail("Not found", 404);
  const access = await getMemberAccess();
  const member = await getMemberSession();
  if (access.forceLogin && !member) return fail("Login required", 401);
  if (item.type === "SHIP" && !access.guestViewShips && !member) return fail("Login required", 401);
  if (item.type === "PRODUCT" && !access.guestViewProducts && !member) return fail("Login required", 401);
  const related = (await listPublished(item.type, locale)).filter((row) => row.id !== item.id).slice(0, 3);
  return ok({ item, related });
}
