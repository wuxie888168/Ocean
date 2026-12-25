import type { PurchaseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { canTransitPurchase } from "@/lib/status";
import { invalidatePublicCache } from "@/lib/settings";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: PurchaseStatus; rejectReason?: string }>(request);
  const current = await prisma.purchaseRequest.findUnique({ where: { id } });
  if (!current) return fail("Not found", 404);
  if (body.status && !canTransitPurchase(current.status, body.status)) {
    return fail(`Cannot change purchase status from ${current.status} to ${body.status}`);
  }
  if (body.status === "REJECTED" && !String(body.rejectReason || current.rejectReason || "").trim()) {
    return fail("Reject reason is required");
  }
  const row = await prisma.purchaseRequest.update({
    where: { id },
    data: {
      status: body.status,
      rejectReason: body.status === "PUBLISHED" ? "" : body.rejectReason,
      publishedAt: body.status === "PUBLISHED" ? new Date() : undefined,
    },
    include: {
      shipType: true,
      member: { select: { id: true, code: true, name: true, email: true } },
    },
  });
  await invalidatePublicCache();
  return ok(row);
}
