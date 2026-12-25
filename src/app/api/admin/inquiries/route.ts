import { NextRequest } from "next/server";
import type { InquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const status = request.nextUrl.searchParams.get("status") as InquiryStatus | null;
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const rows = await prisma.inquiry.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q } },
              { name: { contains: q } },
              { email: { contains: q } },
              { targetName: { contains: q } },
              { targetCode: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(rows);
}
