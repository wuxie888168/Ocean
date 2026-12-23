import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const member = await getMemberSession();
  const body = await readJson<{
    categoryId?: string;
    providerId?: string;
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    shipInfo?: string;
    message?: string;
  }>(request);
  if (!body.categoryId || !body.name || !body.email || !body.message) return fail("Missing required fields");
  const row = await prisma.serviceApplication.create({
    data: {
      code: await nextCode("SV"),
      categoryId: body.categoryId,
      providerId: body.providerId,
      memberId: member?.memberId,
      name: body.name,
      email: body.email,
      phone: body.phone || "",
      company: body.company || "",
      shipInfo: body.shipInfo || "",
      message: body.message,
    },
  });
  return ok({ code: row.code });
}
