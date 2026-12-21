import type { MemberStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: MemberStatus }>(request);
  if (!body.status) return fail("Status is required");
  const row = await prisma.member.update({
    where: { id },
    data: { status: body.status },
    select: { id: true, code: true, name: true, email: true, status: true, createdAt: true },
  });
  return ok(row);
}
