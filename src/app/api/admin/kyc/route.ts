import { NextRequest } from "next/server";
import type { KycStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const status = request.nextUrl.searchParams.get("status") as KycStatus | null;
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const rows = await prisma.member.findMany({
    where: {
      kycStatus: status ? status : { in: ["PENDING", "APPROVED", "REJECTED"] },
      ...(q ? { OR: [{ code: { contains: q } }, { name: { contains: q } }, { email: { contains: q } }] } : {}),
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      code: true,
      name: true,
      email: true,
      kycStatus: true,
      kycDocUrl: true,
      kycNote: true,
      level: true,
      kind: true,
      status: true,
    },
  });
  return ok(rows);
}
