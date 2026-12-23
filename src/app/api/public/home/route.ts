import { prisma } from "@/lib/prisma";
import { getLocale } from "@/lib/i18n";
import { listPublished } from "@/lib/content";
import { cached, getHomepageSettings, getSiteSettings } from "@/lib/settings";
import { getViewer } from "@/lib/viewer";
import { presentListing, presentPurchase } from "@/lib/listings";
import { ok } from "@/lib/http";

export async function GET() {
  const locale = await getLocale();
  const data = await cached(`cache:home:${locale}`, 30, async () => {
    const viewer = await getViewer();
    const [site, homepage, sales, purchases, news] = await Promise.all([
      getSiteSettings(),
      getHomepageSettings(),
      prisma.vesselListing.findMany({
        where: { status: "PUBLISHED", kind: "SECOND_HAND" },
        include: { shipType: true },
        take: 8,
        orderBy: { publishedAt: "desc" },
      }),
      prisma.purchaseRequest.findMany({
        where: { status: "PUBLISHED" },
        include: { shipType: true },
        take: 6,
        orderBy: { publishedAt: "desc" },
      }),
      listPublished("NEWS", locale),
    ]);
    return {
      site,
      homepage,
      sales: sales.map((row) => presentListing(row, viewer, locale)),
      purchases: purchases.map((row) => presentPurchase(row, viewer, locale)),
      news,
    };
  });
  return ok(data);
}
