import { prisma } from "./prisma";
import { getMemberSession } from "./auth";

export async function requireActiveMember() {
  const session = await getMemberSession();
  if (!session) return null;
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member || member.status !== "ACTIVE") return null;
  return member;
}
