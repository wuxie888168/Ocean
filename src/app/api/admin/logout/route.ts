import { destroySession } from "@/lib/auth";
import { ADMIN_COOKIE } from "@/lib/constants";
import { ok } from "@/lib/http";

export async function POST() {
  await destroySession(ADMIN_COOKIE);
  return ok({ loggedOut: true });
}
