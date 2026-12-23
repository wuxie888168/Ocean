import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const body = await readJson<{
    categorySlug?: string;
    name?: string;
    intro?: string;
    contactName?: string;
    phone?: string;
    email?: string;
  }>(request);
  if (!body.categorySlug || !body.name || !body.intro) return fail("Missing required fields");
  const category = await prisma.serviceCategory.findUnique({ where: { slug: body.categorySlug } });
  if (!category) return fail("Unknown category");
  const row = await prisma.serviceProvider.create({
    data: {
      categoryId: category.id,
      name: body.name,
      intro: body.intro,
      contactName: body.contactName || member.name,
      phone: body.phone || member.phone,
      email: body.email || member.email,
      memberId: member.id,
      status: "PENDING",
    },
  });
  return ok(row, 201);
}
