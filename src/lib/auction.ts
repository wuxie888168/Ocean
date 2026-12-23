import { prisma } from "./prisma";
import { resolveAuctionClose } from "./auction-rules";

export async function refreshAuctionStatus(id: string) {
  const lot = await prisma.auctionLot.findUnique({
    where: { id },
    include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
  });
  if (!lot) return null;
  const next = resolveAuctionClose({
    status: lot.status,
    endAt: lot.endAt,
    bidCount: lot.bids.length,
  });
  if (next !== lot.status) {
    return prisma.auctionLot.update({
      where: { id },
      data: {
        status: next as typeof lot.status,
        winnerMemberId: next === "WON" ? lot.bids[0]?.memberId : lot.winnerMemberId,
      },
    });
  }
  return lot;
}

export async function refreshOpenAuctions() {
  const lots = await prisma.auctionLot.findMany({ where: { status: "OPEN" }, select: { id: true } });
  for (const lot of lots) await refreshAuctionStatus(lot.id);
}
