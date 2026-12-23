import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const rows = await prisma.member.findMany({
    where: { kycStatus: { in: ["PENDING", "APPROVED", "REJECTED"] } },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      code: true,
      name: true,
      email: true,
      kycStatus: true,
      kycDocUrl: true,
      level: true,
      kind: true,
    },
  });
  return ok(rows);
}
