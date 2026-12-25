import { NextRequest } from "next/server";
import type { ContentStatus, ContentType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/content";
import { fail, ok, readJson } from "@/lib/http";
import { invalidatePublicCache } from "@/lib/settings";

export async function GET(request: NextRequest) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const type = request.nextUrl.searchParams.get("type") as ContentType | null;
  const status = request.nextUrl.searchParams.get("status") as ContentStatus | null;
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const rows = await prisma.content.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ name: { contains: q } }, { code: { contains: q } }] } : {}),
    },
    include: { translations: true },
    orderBy: { updatedAt: "desc" },
  });
  return ok(rows);
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const body = await readJson<{
    type?: ContentType;
    code?: string;
    name?: string;
    subtitle?: string;
    description?: string;
    spec?: string;
    priceLabel?: string;
    imageNote?: string;
    coverUrl?: string;
    status?: ContentStatus;
  }>(request);
  if (!body.type || !body.name) return fail("Type and name are required");
  const code = body.code?.trim() || `${body.type.slice(0, 3)}-${Date.now()}`;
  const slugBase = slugify(body.name) || code.toLowerCase();
  const row = await prisma.content.create({
    data: {
      type: body.type,
      code,
      slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
      name: body.name,
      subtitle: body.subtitle || "",
      description: body.description || "",
      spec: body.spec || "",
      priceLabel: body.priceLabel || "Request a Quote",
      imageNote: body.imageNote || "",
      coverUrl: body.coverUrl || null,
      status: body.status || "DRAFT",
    },
  });
  await invalidatePublicCache();
  return ok(row, 201);
}
