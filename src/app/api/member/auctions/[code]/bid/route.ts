import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { refreshAuctionStatus } from "@/lib/auction";
import { canPlaceBid } from "@/lib/auction-rules";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request, ctx: { params: Promise<{ code: string }> }) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const { code } = await ctx.params;
  const body = await readJson<{ amount?: number }>(request);
  const lot = await prisma.auctionLot.findFirst({ where: { OR: [{ code: code.toUpperCase() }, { slug: code }] } });
  if (!lot) return fail("Not found", 404);
  await refreshAuctionStatus(lot.id);
  const fresh = await prisma.auctionLot.findUnique({ where: { id: lot.id } });
  if (!fresh) return fail("Not found", 404);
  const application = await prisma.auctionApplication.findUnique({
    where: { lotId_memberId: { lotId: lot.id, memberId: member.id } },
  });
  const check = canPlaceBid({
    lotStatus: fresh.status,
    endAt: fresh.endAt,
    applicationStatus: application?.status,
    amount: Number(body.amount),
    currentPrice: fresh.currentPrice,
  });
  if (!check.ok) return fail(check.error || "Bid rejected");
  const bid = await prisma.auctionBid.create({
    data: { lotId: lot.id, memberId: member.id, amount: Number(body.amount) },
  });
  await prisma.auctionLot.update({ where: { id: lot.id }, data: { currentPrice: Number(body.amount) } });
  return ok(bid, 201);
}
