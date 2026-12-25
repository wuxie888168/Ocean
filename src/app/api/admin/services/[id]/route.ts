import type { ProviderStatus, ServiceAppStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { canTransitProvider, canTransitServiceApp } from "@/lib/status";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR", "CUSTOMER_SERVICE"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ providerStatus?: ProviderStatus; applicationStatus?: ServiceAppStatus }>(request);
  if (body.providerStatus) {
    const current = await prisma.serviceProvider.findUnique({ where: { id } });
    if (!current) return fail("Not found", 404);
    if (!canTransitProvider(current.status, body.providerStatus)) {
      return fail(`Cannot change provider status from ${current.status} to ${body.providerStatus}`);
    }
    return ok(await prisma.serviceProvider.update({ where: { id }, data: { status: body.providerStatus } }));
  }
  if (body.applicationStatus) {
    const current = await prisma.serviceApplication.findUnique({ where: { id } });
    if (!current) return fail("Not found", 404);
    if (!canTransitServiceApp(current.status, body.applicationStatus)) {
      return fail(`Cannot change application status from ${current.status} to ${body.applicationStatus}`);
    }
    return ok(await prisma.serviceApplication.update({ where: { id }, data: { status: body.applicationStatus } }));
  }
  return fail("Nothing to update");
}
