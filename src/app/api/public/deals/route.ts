import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/viewer";
import { canSeePrice, maskPrice } from "@/lib/mask";
import { ok } from "@/lib/http";

export async function GET() {
  const viewer = await getViewer();
  const rows = await prisma.dealRecord.findMany({ orderBy: { dealDate: "desc" } });
  return ok(
    rows.map((row) => ({
      ...row,
      shipName: canSeePrice(viewer) ? row.shipName : "***",
      price: maskPrice(row.priceAmount, row.priceCurrency, canSeePrice(viewer)),
      priceAmount: canSeePrice(viewer) ? row.priceAmount : null,
    })),
  );
}
