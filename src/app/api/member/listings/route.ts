import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";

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
  if (!body.title || !body.shipTypeId) return fail("Title and ship type are required");
  const kind = body.kind === "NEWBUILDING" || body.kind === "PROPOSED" ? body.kind : "SECOND_HAND";
  const code = await nextCode(kind === "SECOND_HAND" ? "SS" : "SN");
  const row = await prisma.vesselListing.create({
    data: {
      code,
      slug: code.toLowerCase(),
      kind,
      status: body.submit ? "PENDING" : "DRAFT",
      title: String(body.title),
      shipTypeId: String(body.shipTypeId),
      classSociety: String(body.classSociety || ""),
      flag: String(body.flag || ""),
      buildPlace: String(body.buildPlace || ""),
      buildYear: typeof body.buildYear === "number" ? body.buildYear : null,
      dwt: typeof body.dwt === "number" ? body.dwt : null,
      loa: typeof body.loa === "number" ? body.loa : null,
      beam: typeof body.beam === "number" ? body.beam : null,
      depth: typeof body.depth === "number" ? body.depth : null,
      navigationArea: String(body.navigationArea || ""),
      priceAmount: typeof body.priceAmount === "number" ? body.priceAmount : null,
      vesselName: String(body.vesselName || ""),
      remarks: String(body.remarks || ""),
      photos: [],
      extraSpecs: {},
      contactName: String(body.contactName || member.name),
      contactPhone: String(body.contactPhone || member.phone),
      contactEmail: String(body.contactEmail || member.email),
      posterRole: member.posterRole,
      memberId: member.id,
    },
  });
  return ok(row, 201);
}
