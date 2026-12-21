import { prisma } from "@/lib/prisma";
import { getRedis } from "@/lib/redis";
import { fail, ok } from "@/lib/http";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const pong = await getRedis().ping();
    return ok({ mysql: true, redis: pong === "PONG" });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "unhealthy", 500);
  }
}
