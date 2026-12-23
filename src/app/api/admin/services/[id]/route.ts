import type { ProviderStatus, ServiceAppStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ providerStatus?: ProviderStatus; applicationStatus?: ServiceAppStatus }>(request);
  if (body.providerStatus) {
    return ok(await prisma.serviceProvider.update({ where: { id }, data: { status: body.providerStatus } }));
  }
  if (body.applicationStatus) {
    return ok(await prisma.serviceApplication.update({ where: { id }, data: { status: body.applicationStatus } }));
  }
  return fail("Nothing to update");
}
