import type { AuctionAppStatus, AuctionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: AuctionStatus; applicationId?: string; applicationStatus?: AuctionAppStatus }>(request);
  if (body.applicationId && body.applicationStatus) {
    const app = await prisma.auctionApplication.update({
      where: { id: body.applicationId },
      data: { status: body.applicationStatus },
    });
    return ok(app);
  }
  const row = await prisma.auctionLot.update({ where: { id }, data: { status: body.status } });
  return ok(row);
}
