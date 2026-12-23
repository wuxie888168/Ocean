import { NextRequest } from "next/server";
import type { MemberStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const status = request.nextUrl.searchParams.get("status") as MemberStatus | null;
  const rows = await prisma.member.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ code: { contains: q } }, { name: { contains: q } }, { email: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      name: true,
      email: true,
      status: true,
      level: true,
      kycStatus: true,
      createdAt: true,
    },
  });
  return ok(rows);
}
