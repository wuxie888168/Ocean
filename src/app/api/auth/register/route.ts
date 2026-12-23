import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  consumeEmailCode,
  cookieOptions,
  createMemberSession,
  hashPassword,
  nextMemberCode,
} from "@/lib/auth";
import { MEMBER_COOKIE } from "@/lib/constants";
import { fail, ok, readJson } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

export async function POST(request: Request) {
  const access = await getMemberAccess();
  if (!access.registerEnabled) return fail("Registration is disabled", 403);
  const body = await readJson<{ name?: string; email?: string; password?: string; code?: string }>(request);
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password || "";
  if (!name || !email || password.length < 6) return fail("Name, email and password (6+) are required");
  if (access.emailCodeEnabled) {
    const valid = await consumeEmailCode(email, "register", (body.code || "").trim());
    if (!valid) return fail("Invalid verification code");
  }
  const exists = await prisma.member.findUnique({ where: { email } });
  if (exists) return fail("Email already registered");
  const member = await prisma.member.create({
    data: {
      code: await nextMemberCode(),
      name,
      email,
      passwordHash: await hashPassword(password),
    },
  });
  const sessionId = await createMemberSession(member);
  (await cookies()).set(MEMBER_COOKIE, sessionId, cookieOptions());
  return ok({ id: member.id, name: member.name, email: member.email, code: member.code });
}
