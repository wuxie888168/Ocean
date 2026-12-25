import { NextRequest } from "next/server";
import type { ListingKind, ListingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";
import { invalidatePublicCache } from "@/lib/settings";

const listingInclude = {
  shipType: true,
  member: { select: { id: true, code: true, name: true, email: true, level: true } },
} as const;

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const kind = request.nextUrl.searchParams.get("kind") as ListingKind | null;
  const status = request.nextUrl.searchParams.get("status") as ListingStatus | null;
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const rows = await prisma.vesselListing.findMany({
    where: {
      ...(kind ? { kind } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q } },
              { title: { contains: q } },
              { vesselName: { contains: q } },
              { shipType: { nameZh: { contains: q } } },
            ],
          }
        : {}),
    },
    include: listingInclude,
    orderBy: { updatedAt: "desc" },
  });
  return ok(rows);
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<Record<string, unknown>>(request);
  if (!body.title || !body.shipTypeId) return fail("Title and ship type are required");
  const kind = (body.kind as ListingKind) || "SECOND_HAND";
  const code = String(body.code || (await nextCode(kind === "SECOND_HAND" ? "SS" : "SN")));
  const row = await prisma.vesselListing.create({
    data: {
      code,
      slug: code.toLowerCase(),
      kind,
      status: (body.status as ListingStatus) || "PUBLISHED",
      title: String(body.title),
      shipTypeId: String(body.shipTypeId),
      classSociety: String(body.classSociety || ""),
      flag: String(body.flag || ""),
      buildPlace: String(body.buildPlace || ""),
      buildYear: body.buildYear ? Number(body.buildYear) : null,
      buildMonth: body.buildMonth ? Number(body.buildMonth) : null,
      loa: body.loa ? Number(body.loa) : null,
      beam: body.beam ? Number(body.beam) : null,
      depth: body.depth ? Number(body.depth) : null,
      dwt: body.dwt ? Number(body.dwt) : null,
      navigationArea: String(body.navigationArea || ""),
      vesselName: String(body.vesselName || ""),
      imo: String(body.imo || ""),
      priceAmount: body.priceAmount ? Number(body.priceAmount) : null,
      priceCurrency: String(body.priceCurrency || "USD"),
      remarks: String(body.remarks || ""),
      photos: [],
      extraSpecs: {},
      contactName: String(body.contactName || "Ocean Marine Desk"),
      contactPhone: String(body.contactPhone || ""),
      contactEmail: String(body.contactEmail || ""),
      publishedAt: new Date(),
    },
    include: listingInclude,
  });
  await invalidatePublicCache();
  return ok(row, 201);
}
