import { NextRequest } from "next/server";
import type { PurchaseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const status = request.nextUrl.searchParams.get("status") as PurchaseStatus | null;
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const rows = await prisma.purchaseRequest.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q } },
              { title: { contains: q } },
              { shipType: { nameZh: { contains: q } } },
            ],
          }
        : {}),
    },
    include: {
      shipType: true,
      member: { select: { id: true, code: true, name: true, email: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return ok(rows);
}
