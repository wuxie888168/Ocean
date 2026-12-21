import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const member = await getMemberSession();
  if (!member) return fail("Login required", 401);
  const rows = await prisma.inquiry.findMany({
    where: { OR: [{ memberId: member.memberId }, { email: member.email }] },
    orderBy: { createdAt: "desc" },
  });
  return ok(rows);
}
