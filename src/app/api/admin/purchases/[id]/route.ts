import type { PurchaseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: PurchaseStatus; rejectReason?: string }>(request);
  const row = await prisma.purchaseRequest.update({
    where: { id },
    data: {
      status: body.status,
      rejectReason: body.rejectReason,
      publishedAt: body.status === "PUBLISHED" ? new Date() : undefined,
    },
  });
  return ok(row);
}
