import type { ListingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { canTransitListing } from "@/lib/status";
import { invalidatePublicCache } from "@/lib/settings";

const listingInclude = {
  shipType: true,
  member: { select: { id: true, code: true, name: true, email: true, level: true } },
} as const;

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.vesselListing.findUnique({ where: { id }, include: listingInclude });
  if (!row) return fail("Not found", 404);
  return ok(row);
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const body = await readJson<{ status?: ListingStatus; rejectReason?: string; title?: string }>(request);
  const current = await prisma.vesselListing.findUnique({ where: { id } });
  if (!current) return fail("Not found", 404);
  if (body.status && !canTransitListing(current.status, body.status)) {
    return fail(`Cannot change listing status from ${current.status} to ${body.status}`);
  }
  if (body.status === "REJECTED" && !String(body.rejectReason || current.rejectReason || "").trim()) {
    return fail("Reject reason is required");
  }
  const row = await prisma.vesselListing.update({
    where: { id },
    data: {
      status: body.status,
      rejectReason: body.status === "PUBLISHED" ? "" : body.rejectReason,
      title: body.title,
      publishedAt: body.status === "PUBLISHED" ? new Date() : undefined,
    },
    include: listingInclude,
  });
  await invalidatePublicCache();
  return ok(row);
}
