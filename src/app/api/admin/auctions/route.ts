import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { nextCode } from "@/lib/listings";
import { refreshOpenAuctions } from "@/lib/auction";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  await refreshOpenAuctions();
  const rows = await prisma.auctionLot.findMany({
    include: { shipType: true, applications: { include: { member: true } }, bids: true },
    orderBy: { updatedAt: "desc" },
  });
  return ok(
    rows.map((row) => ({
      ...row,
      applications: row.applications.map((app) => ({
        ...app,
        member: { id: app.member.id, code: app.member.code, name: app.member.name, email: app.member.email },
      })),
    })),
  );
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<Record<string, unknown>>(request);
  if (!body.title || !body.shipTypeId || !body.startPrice) return fail("Missing required fields");
  const code = await nextCode("AC");
  const startPrice = Number(body.startPrice);
  const row = await prisma.auctionLot.create({
    data: {
      code,
      slug: code.toLowerCase(),
      status: "OPEN",
      title: String(body.title),
      shipTypeId: String(body.shipTypeId),
      classSociety: String(body.classSociety || ""),
      flag: String(body.flag || ""),
      buildPlace: String(body.buildPlace || ""),
      startPrice,
      currentPrice: startPrice,
      depositAmount: Number(body.depositAmount || 0),
      remarks: String(body.remarks || ""),
      startAt: body.startAt ? new Date(String(body.startAt)) : new Date(),
      endAt: body.endAt ? new Date(String(body.endAt)) : new Date(Date.now() + 7 * 86400000),
    },
  });
  return ok(row, 201);
}
