import { destroySession } from "@/lib/auth";
import { MEMBER_COOKIE } from "@/lib/constants";
import { ok } from "@/lib/http";

export async function POST() {
  await destroySession(MEMBER_COOKIE);
  return ok({ loggedOut: true });
}
