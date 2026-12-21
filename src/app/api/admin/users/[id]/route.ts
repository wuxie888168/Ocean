import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ name?: string; role?: Role; password?: string }>(request);
  const row = await prisma.user.update({
    where: { id },
    data: {
      name: body.name,
      role: body.role,
      ...(body.password ? { passwordHash: await hashPassword(body.password) } : {}),
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return ok(row);
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  if (id === session.userId) return fail("Cannot delete current user");
  await prisma.user.delete({ where: { id } });
  return ok({ deleted: true });
}
