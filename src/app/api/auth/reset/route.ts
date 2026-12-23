import { prisma } from "@/lib/prisma";
import { consumeEmailCode, hashPassword } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson<{ email?: string; code?: string; password?: string }>(request);
  const email = body.email?.trim().toLowerCase();
  if (!email || !body.password || body.password.length < 6) return fail("Email and new password are required");
  const valid = await consumeEmailCode(email, "reset", (body.code || "").trim());
  if (!valid) return fail("Invalid verification code");
  const member = await prisma.member.findUnique({ where: { email } });
  if (!member) return fail("Account not found", 404);
  await prisma.member.update({
    where: { id: member.id },
    data: { passwordHash: await hashPassword(body.password) },
  });
  return ok({ reset: true });
}
