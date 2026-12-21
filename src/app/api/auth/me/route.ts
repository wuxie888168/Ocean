import { getMemberSession } from "@/lib/auth";
import { ok } from "@/lib/http";

export async function GET() {
  const session = await getMemberSession();
  return ok(session);
}
