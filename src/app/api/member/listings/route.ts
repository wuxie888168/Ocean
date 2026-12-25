import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";
import { asNumber, parseListingPayload, validateSubmit } from "@/lib/listing-payload";

export async function GET() {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const rows = await prisma.vesselListing.findMany({
    where: { memberId: member.id },
    include: { shipType: true },
    orderBy: { updatedAt: "desc" },
  });
  return ok(rows);
}

export async function POST(request: Request) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const body = await readJson<Record<string, unknown>>(request);
  if (!body.shipTypeId) return fail("Ship type is required");
  const shipType = await prisma.shipType.findUnique({ where: { id: String(body.shipTypeId) }, include: { parent: true } });
  if (!shipType) return fail("Ship type is required");
  const parsed = parseListingPayload(body, shipType.parent?.slug);
  if (body.submit) {
    const error = validateSubmit(body, parsed, shipType.parent?.slug);
    if (error) return fail(error);
  }
  const kind = body.kind === "NEWBUILDING" || body.kind === "PROPOSED" ? body.kind : "SECOND_HAND";
  const code = await nextCode(kind === "SECOND_HAND" ? "SS" : "SN");
  const title = String(body.title || body.vesselName || code);
  const row = await prisma.vesselListing.create({
    data: {
      code,
      slug: code.toLowerCase(),
      kind,
      status: body.submit ? "PENDING" : "DRAFT",
      title,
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
      memberId: member.id,
    },
  });
  return ok(row, 201);
}
