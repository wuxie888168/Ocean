import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  return ok(await prisma.shipType.findMany({ orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }] }));
}
