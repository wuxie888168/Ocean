import { getAdminSession } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return fail("Unauthorized", 401);
  return ok(session);
}
