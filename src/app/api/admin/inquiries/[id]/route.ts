import type { InquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { canTransitInquiry } from "@/lib/status";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: InquiryStatus }>(request);
  if (!body.status) return fail("Status is required");
  const current = await prisma.inquiry.findUnique({ where: { id } });
  if (!current) return fail("Not found", 404);
  if (!canTransitInquiry(current.status, body.status)) {
    return fail(`Cannot change inquiry status from ${current.status} to ${body.status}`);
  }
  const row = await prisma.inquiry.update({ where: { id }, data: { status: body.status } });
  return ok(row);
}
