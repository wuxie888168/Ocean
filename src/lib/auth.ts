import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import type { Member, MemberLevel, Role, User } from "@prisma/client";
import { prisma } from "./prisma";
import { getRedis } from "./redis";
import {
  ADMIN_COOKIE,
  CODE_RATE_SECONDS,
  CODE_TTL_SECONDS,
  MEMBER_COOKIE,
  SESSION_TTL_SECONDS,
} from "./constants";
import { sendVerificationEmail } from "./mail";

export type AdminSession = {
  kind: "admin";
  userId: string;
  role: Role;
  email: string;
  name: string;
};

export type MemberSession = {
  kind: "member";
  memberId: string;
  email: string;
  name: string;
  code: string;
  level: MemberLevel;
};

function sessionKey(id: string) {
  return `session:${id}`;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

async function writeSession(payload: AdminSession | MemberSession) {
  const id = randomBytes(24).toString("hex");
  await getRedis().set(sessionKey(id), JSON.stringify(payload), "EX", SESSION_TTL_SECONDS);
  return id;
}

async function readSession<T>(id: string | undefined): Promise<T | null> {
  if (!id) return null;
  const raw = await getRedis().get(sessionKey(id));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function createAdminSession(user: User) {
  return writeSession({
    kind: "admin",
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });
}

export async function createMemberSession(member: Member) {
  return writeSession({
    kind: "member",
    memberId: member.id,
    email: member.email,
    name: member.name,
    code: member.code,
    level: member.level,
  });
}

export async function destroySession(cookieName: string) {
  const store = await cookies();
  const id = store.get(cookieName)?.value;
  if (id) await getRedis().del(sessionKey(id));
  store.set(cookieName, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function getAdminSession() {
  const store = await cookies();
  return readSession<AdminSession>(store.get(ADMIN_COOKIE)?.value);
}

export async function getMemberSession() {
  const store = await cookies();
  return readSession<MemberSession>(store.get(MEMBER_COOKIE)?.value);
}

export async function requireAdmin(roles?: Role[]) {
  const session = await getAdminSession();
  if (!session) return null;
  if (roles && !roles.includes(session.role)) return null;
  return session;
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function issueEmailCode(email: string, purpose: string) {
  try {
    const redis = getRedis();
    const rateKey = `verify:rate:${purpose}:${email.toLowerCase()}`;
    const limited = await redis.get(rateKey);
    if (limited) {
      throw new Error("Please wait before requesting another code");
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await redis.set(`verify:${purpose}:${email.toLowerCase()}`, code, "EX", CODE_TTL_SECONDS);
    await redis.set(rateKey, "1", "EX", CODE_RATE_SECONDS);
    const mail = await sendVerificationEmail(email, code, purpose);
    return mail;
  } catch (error) {
    if (error instanceof Error && error.message === "Please wait before requesting another code") {
      throw error;
    }
    throw new Error("Verification service is unavailable. Please start Redis and try again.");
  }
}

export async function consumeEmailCode(email: string, purpose: string, code: string) {
  const redis = getRedis();
  const key = `verify:${purpose}:${email.toLowerCase()}`;
  const saved = await redis.get(key);
  if (!saved || saved !== code) return false;
  await redis.del(key);
  return true;
}

export async function nextMemberCode() {
  const count = await prisma.member.count();
  return `MB-${String(count + 1).padStart(4, "0")}`;
}

export async function nextInquiryCode() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const prefix = `INQ-${y}${m}${d}-`;
  const latest = await prisma.inquiry.findFirst({
    where: { code: { startsWith: prefix } },
    orderBy: { code: "desc" },
  });
  const seq = latest ? Number(latest.code.slice(-4)) + 1 : 1;
  return `${prefix}${String(seq).padStart(4, "0")}`;
}
