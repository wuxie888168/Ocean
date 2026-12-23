import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  return ok(await prisma.dealRecord.findMany({ orderBy: { dealDate: "desc" } }));
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<Record<string, unknown>>(request);
  if (!body.shipName || !body.shipType) return fail("Ship name and type are required");
  const code = await nextCode("DL");
  const row = await prisma.dealRecord.create({
    data: {
      code,
      shipName: String(body.shipName),
      shipType: String(body.shipType),
      ownerCountry: String(body.ownerCountry || ""),
      particulars: String(body.particulars || ""),
      buyerCountry: String(body.buyerCountry || ""),
      sellerCountry: String(body.sellerCountry || ""),
      priceAmount: body.priceAmount ? Number(body.priceAmount) : null,
      dwt: body.dwt ? Number(body.dwt) : null,
      dealDate: body.dealDate ? new Date(String(body.dealDate)) : new Date(),
      scope: body.scope === "DOMESTIC" ? "DOMESTIC" : "INTERNATIONAL",
    },
  });
  return ok(row, 201);
}
