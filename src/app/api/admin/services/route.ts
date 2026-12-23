import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const [providers, applications] = await Promise.all([
    prisma.serviceProvider.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } }),
    prisma.serviceApplication.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return ok({ providers, applications });
}
