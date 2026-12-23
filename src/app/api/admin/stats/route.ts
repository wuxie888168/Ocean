import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const [listings, purchases, auctions, inquiries, members, news, pendingKyc, recent] = await Promise.all([
    prisma.vesselListing.count(),
    prisma.purchaseRequest.count(),
    prisma.auctionLot.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.member.count(),
    prisma.content.count({ where: { type: "NEWS" } }),
    prisma.member.count({ where: { kycStatus: "PENDING" } }),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return ok({ listings, purchases, auctions, inquiries, members, news, pendingKyc, recent });
}
