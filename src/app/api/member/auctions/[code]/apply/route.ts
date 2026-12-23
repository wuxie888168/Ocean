import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { refreshAuctionStatus } from "@/lib/auction";
import { fail, ok } from "@/lib/http";

export async function POST(_request: Request, ctx: { params: Promise<{ code: string }> }) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const { code } = await ctx.params;
  const lot = await prisma.auctionLot.findFirst({ where: { OR: [{ code: code.toUpperCase() }, { slug: code }] } });
  if (!lot) return fail("Not found", 404);
  await refreshAuctionStatus(lot.id);
  const row = await prisma.auctionApplication.upsert({
    where: { lotId_memberId: { lotId: lot.id, memberId: member.id } },
    update: {},
    create: { lotId: lot.id, memberId: member.id },
  });
  return ok(row);
}
