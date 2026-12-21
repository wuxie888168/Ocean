import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR"]);
  if (!session) return fail("Unauthorized", 401);
  const rows = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return ok(rows);
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR"]);
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<{ name?: string; email?: string; password?: string; role?: Role }>(request);
  if (!body.name || !body.email || !body.password || !body.role) return fail("All fields are required");
  const row = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email.trim().toLowerCase(),
      passwordHash: await hashPassword(body.password),
      role: body.role,
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return ok(row, 201);
}
