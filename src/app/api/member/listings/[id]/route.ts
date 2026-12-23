import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.vesselListing.findUnique({ where: { id } });
  if (!row || row.memberId !== member.id) return fail("Not found", 404);
  const body = await readJson<{ title?: string; status?: "DRAFT" | "PENDING" | "DISABLED" }>(request);
  const updated = await prisma.vesselListing.update({
    where: { id },
    data: {
      title: body.title ?? row.title,
      status: body.status && ["DRAFT", "PENDING", "DISABLED"].includes(body.status) ? body.status : row.status,
    },
  });
  return ok(updated);
}
