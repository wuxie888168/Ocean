import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return fail("Unauthorized", 401);
  const [ships, services, products, inquiries, members, news, recent] = await Promise.all([
    prisma.content.count({ where: { type: "SHIP" } }),
    prisma.content.count({ where: { type: "SERVICE" } }),
    prisma.content.count({ where: { type: "PRODUCT" } }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.member.count(),
    prisma.content.count({ where: { type: "NEWS" } }),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return ok({ ships, services, products, inquiries, members, news, recent });
}
