import type { KycStatus, MemberLevel, MemberStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: MemberStatus; level?: MemberLevel; kycStatus?: KycStatus }>(request);
  const data: { status?: MemberStatus; level?: MemberLevel; kycStatus?: KycStatus } = {};
  if (body.status) data.status = body.status;
  if (body.level) data.level = body.level;
  if (body.kycStatus) {
    data.kycStatus = body.kycStatus;
    if (body.kycStatus === "APPROVED" && !body.level) data.level = "INTERMEDIATE";
  }
  const row = await prisma.member.update({
    where: { id },
    data,
    select: { id: true, code: true, name: true, email: true, status: true, level: true, kycStatus: true, createdAt: true },
  });
  return ok(row);
}
