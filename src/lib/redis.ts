import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };

export function getRedis() {
  if (!globalForRedis.redis) {
    const url = process.env.REDIS_URL || "redis://127.0.0.1:6379";
    globalForRedis.redis = new Redis(url, {
      maxRetriesPerRequest: 3,
      lazyConnect: false,
    });
    globalForRedis.redis.on("error", (error) => {
      console.error("[redis]", error.message);
    });
  }
  return globalForRedis.redis;
}
