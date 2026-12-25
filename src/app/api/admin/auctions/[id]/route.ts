import type { AuctionAppStatus, AuctionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { refreshAuctionStatus } from "@/lib/auction";
import { canTransitAuction, canTransitAuctionApp } from "@/lib/status";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  await refreshAuctionStatus(id);
  const body = await readJson<{ status?: AuctionStatus; applicationId?: string; applicationStatus?: AuctionAppStatus }>(request);
  if (body.applicationId && body.applicationStatus) {
    const current = await prisma.auctionApplication.findUnique({ where: { id: body.applicationId } });
    if (!current || current.lotId !== id) return fail("Application not found", 404);
    if (!canTransitAuctionApp(current.status, body.applicationStatus)) {
      return fail(`Cannot change application status from ${current.status} to ${body.applicationStatus}`);
    }
    const app = await prisma.auctionApplication.update({
      where: { id: body.applicationId },
      data: { status: body.applicationStatus },
    });
    return ok(app);
  }
  if (!body.status) return fail("Status is required");
  const lot = await prisma.auctionLot.findUnique({ where: { id } });
  if (!lot) return fail("Not found", 404);
  if (!canTransitAuction(lot.status, body.status)) {
    return fail(`Cannot change auction status from ${lot.status} to ${body.status}`);
  }
  const row = await prisma.auctionLot.update({ where: { id }, data: { status: body.status } });
  return ok(row);
}
