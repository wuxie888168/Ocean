import type { KycStatus, MemberLevel, MemberStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { canTransitKyc, canTransitMember } from "@/lib/status";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: MemberStatus; level?: MemberLevel; kycStatus?: KycStatus; kycNote?: string }>(request);
  const current = await prisma.member.findUnique({ where: { id } });
  if (!current) return fail("Not found", 404);
  const data: { status?: MemberStatus; level?: MemberLevel; kycStatus?: KycStatus; kycNote?: string } = {};
  if (body.status) {
    if (!canTransitMember(current.status, body.status)) {
      return fail(`Cannot change member status from ${current.status} to ${body.status}`);
    }
    data.status = body.status;
  }
  if (body.level) data.level = body.level;
  if (body.kycStatus) {
    if (!canTransitKyc(current.kycStatus, body.kycStatus)) {
      return fail(`Cannot change KYC status from ${current.kycStatus} to ${body.kycStatus}`);
    }
    data.kycStatus = body.kycStatus;
    if (typeof body.kycNote === "string") data.kycNote = body.kycNote;
    if (body.kycStatus === "APPROVED" && !body.level && current.level === "BASIC") data.level = "INTERMEDIATE";
    if (body.kycStatus === "REJECTED" && current.level === "INTERMEDIATE" && current.kycStatus === "APPROVED") {
      data.level = "BASIC";
    }
  }
  const row = await prisma.member.update({
    where: { id },
    data,
    select: {
      id: true,
      code: true,
      name: true,
      email: true,
      status: true,
      level: true,
      kycStatus: true,
      kycDocUrl: true,
      kycNote: true,
      createdAt: true,
    },
  });
  return ok(row);
}
