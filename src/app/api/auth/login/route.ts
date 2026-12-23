import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { consumeEmailCode, cookieOptions, createMemberSession, verifyPassword } from "@/lib/auth";
import { MEMBER_COOKIE } from "@/lib/constants";
import { fail, ok, readJson } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

export async function POST(request: Request) {
  const access = await getMemberAccess();
  if (!access.memberLoginEnabled) return fail("Member login is disabled", 403);
  const body = await readJson<{ email?: string; password?: string; code?: string }>(request);
  const email = body.email?.trim().toLowerCase();
  if (!email || !body.password) return fail("Email and password are required");
  const member = await prisma.member.findUnique({ where: { email } });
  if (!member || !(await verifyPassword(body.password, member.passwordHash))) {
    return fail("Invalid email or password", 401);
  }
  if (member.status !== "ACTIVE") return fail("This account is disabled", 403);
  if (access.emailCodeEnabled) {
    const valid = await consumeEmailCode(email, "login", (body.code || "").trim());
    if (!valid) return fail("Invalid verification code");
  }
  const sessionId = await createMemberSession(member);
  (await cookies()).set(MEMBER_COOKIE, sessionId, cookieOptions());
  return ok({ id: member.id, name: member.name, email: member.email, code: member.code });
}
