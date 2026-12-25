import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { fail, ok, readJson } from "@/lib/http";
import { asNumber, parseListingPayload, validateSubmit } from "@/lib/listing-payload";

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.vesselListing.findUnique({ where: { id }, include: { shipType: { include: { parent: true } } } });
  if (!row || row.memberId !== member.id) return fail("Not found", 404);
  return ok(row);
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.vesselListing.findUnique({ where: { id } });
  if (!row || row.memberId !== member.id) return fail("Not found", 404);
  const body = await readJson<Record<string, unknown>>(request);
  if (body.status && !body.shipTypeId) {
    const updated = await prisma.vesselListing.update({
      where: { id },
      data: {
        title: typeof body.title === "string" ? body.title : row.title,
        status: ["DRAFT", "PENDING", "DISABLED"].includes(String(body.status)) ? (body.status as "DRAFT" | "PENDING" | "DISABLED") : row.status,
      },
    });
    return ok(updated);
  }
  if (!["DRAFT", "REJECTED", "PENDING"].includes(row.status)) return fail("This listing cannot be edited");
  const shipTypeId = String(body.shipTypeId || row.shipTypeId);
  const shipType = await prisma.shipType.findUnique({ where: { id: shipTypeId }, include: { parent: true } });
  if (!shipType) return fail("Ship type is required");
  const parsed = parseListingPayload(body, shipType.parent?.slug);
  if (body.submit) {
    const error = validateSubmit(body, parsed, shipType.parent?.slug);
    if (error) return fail(error);
  }
  const updated = await prisma.vesselListing.update({
    where: { id },
    data: {
      status: body.submit ? "PENDING" : "DRAFT",
      title: String(body.title || body.vesselName || row.title),
      shipTypeId: shipType.id,
      classSociety: String(body.classSociety || ""),
      flag: String(body.flag || ""),
      buildPlace: String(body.buildPlace || ""),
      buildYear: asNumber(body.buildYear),
      buildMonth: asNumber(body.buildMonth),
      dwt: asNumber(body.dwt),
      loa: asNumber(body.loa),
      beam: asNumber(body.beam),
      depth: asNumber(body.depth),
      draft: asNumber(body.draft),
      gt: asNumber(body.gt),
      nt: asNumber(body.nt),
      teu: asNumber(body.teu) ?? asNumber((parsed.extraSpecs as { teu?: string }).teu),
      navigationArea: String(body.navigationArea || ""),
      priceAmount: asNumber(body.priceAmount),
      priceCurrency: body.priceCurrency === "CNY" ? "CNY" : "USD",
      vesselName: String(body.vesselName || ""),
      imo: String(body.imo || ""),
      remarks: String(body.remarks || ""),
      photos: parsed.photos,
      coverUrl: parsed.coverUrl,
      extraSpecs: parsed.extraSpecs,
      hasClassCert: parsed.hasClassCert,
      hasGa: parsed.hasGa,
      hasOwnership: parsed.hasOwnership,
      hasNationality: parsed.hasNationality,
      hasEquipmentList: parsed.hasEquipmentList,
      operatingStatus: String(body.operatingStatus || ""),
      maintenance: String(body.maintenance || ""),
      surveyNote: String(body.surveyNote || ""),
      contactName: String(body.contactName || member.name),
      contactPhone: String(body.contactPhone || member.phone),
      contactEmail: String(body.contactEmail || member.email),
      posterRole: parsed.posterRole,
      rejectReason: body.submit ? "" : row.rejectReason,
    },
  });
  return ok(updated);
}
