import { getPublishedListing, presentListing } from "@/lib/listings";
import { getViewer } from "@/lib/viewer";
import { getLocale } from "@/lib/i18n";
import { fail, ok } from "@/lib/http";

export async function GET(_request: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const row = (await getPublishedListing(code.toUpperCase())) || (await getPublishedListing(code));
  if (!row) return fail("Not found", 404);
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  return ok(presentListing(row, viewer, locale));
}
