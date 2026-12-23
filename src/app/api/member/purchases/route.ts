import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { nextCode } from "@/lib/listings";
import { fail, ok, readJson } from "@/lib/http";

export async function GET() {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  return ok(await prisma.purchaseRequest.findMany({ where: { memberId: member.id }, orderBy: { updatedAt: "desc" } }));
}

export async function POST(request: Request) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const body = await readJson<Record<string, unknown>>(request);
  if (!body.title || !body.shipTypeId) return fail("Title and ship type are required");
  const code = await nextCode("SP");
  const row = await prisma.purchaseRequest.create({
    data: {
      code,
      slug: code.toLowerCase(),
      status: body.submit ? "PENDING" : "DRAFT",
      title: String(body.title),
      shipTypeId: String(body.shipTypeId),
      classSociety: String(body.classSociety || ""),
      buildPlace: String(body.buildPlace || ""),
      yearFrom: typeof body.yearFrom === "number" ? body.yearFrom : null,
      yearTo: typeof body.yearTo === "number" ? body.yearTo : null,
      dwtMin: typeof body.dwtMin === "number" ? body.dwtMin : null,
      dwtMax: typeof body.dwtMax === "number" ? body.dwtMax : null,
      navigationArea: String(body.navigationArea || ""),
      budgetAmount: typeof body.budgetAmount === "number" ? body.budgetAmount : null,
      remarks: String(body.remarks || ""),
      contactName: String(body.contactName || member.name),
      contactPhone: String(body.contactPhone || member.phone),
      contactEmail: String(body.contactEmail || member.email),
      posterRole: member.posterRole,
      memberId: member.id,
    },
  });
  return ok(row, 201);
}
