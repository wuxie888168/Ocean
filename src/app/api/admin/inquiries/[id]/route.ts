import type { InquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: InquiryStatus }>(request);
  if (!body.status) return fail("Status is required");
  const row = await prisma.inquiry.update({ where: { id }, data: { status: body.status } });
  return ok(row);
}
