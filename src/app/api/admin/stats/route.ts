import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";
import { refreshOpenAuctions } from "@/lib/auction";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  await refreshOpenAuctions();
  const [
    listings,
    pendingListings,
    purchases,
    pendingPurchases,
    auctions,
    openAuctions,
    inquiries,
    members,
    news,
    pendingKyc,
    recent,
  ] = await Promise.all([
    prisma.vesselListing.count(),
    prisma.vesselListing.count({ where: { status: "PENDING" } }),
    prisma.purchaseRequest.count(),
    prisma.purchaseRequest.count({ where: { status: "PENDING" } }),
    prisma.auctionLot.count(),
    prisma.auctionLot.count({ where: { status: "OPEN" } }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.member.count(),
    prisma.content.count({ where: { type: "NEWS" } }),
    prisma.member.count({ where: { kycStatus: "PENDING" } }),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return ok({
    listings,
    pendingListings,
    purchases,
    pendingPurchases,
    auctions,
    openAuctions,
    inquiries,
    members,
    news,
    pendingKyc,
    recent,
  });
}
