import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const member = await getMemberSession();
  const body = await readJson<{ name?: string; email?: string; company?: string; phone?: string }>(request);
  if (!body.name || !body.email) return fail("Name and email are required");
  const row = await prisma.conferenceRegistration.create({
    data: {
      name: body.name,
      email: body.email,
      company: body.company || "",
      phone: body.phone || "",
      memberId: member?.memberId,
    },
  });
  return ok({ id: row.id });
}
