import { prisma } from "./prisma";
import { getMemberSession } from "./auth";
import type { Viewer } from "./mask";

export async function getViewer(): Promise<Viewer> {
  const session = await getMemberSession();
  if (!session) return null;
  const member = await prisma.member.findUnique({
    where: { id: session.memberId },
    select: { id: true, level: true, status: true },
  });
  if (!member) return null;
  return { memberId: member.id, level: member.level, status: member.status };
}
