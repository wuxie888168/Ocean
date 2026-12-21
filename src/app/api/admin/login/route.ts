import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { cookieOptions, createAdminSession, verifyPassword } from "@/lib/auth";
import { ADMIN_COOKIE } from "@/lib/constants";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson<{ email?: string; password?: string }>(request);
  const email = body.email?.trim().toLowerCase();
  if (!email || !body.password) return fail("Email and password are required");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
    return fail("Invalid email or password", 401);
  }
  const sessionId = await createAdminSession(user);
  (await cookies()).set(ADMIN_COOKIE, sessionId, cookieOptions());
  return ok({ id: user.id, name: user.name, email: user.email, role: user.role });
}
