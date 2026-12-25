import type { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { invalidatePublicCache } from "@/lib/settings";
import { canTransitContent } from "@/lib/status";

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.content.findUnique({ where: { id }, include: { translations: true } });
  if (!row) return fail("Not found", 404);
  return ok(row);
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const current = await prisma.content.findUnique({ where: { id } });
  if (!current) return fail("Not found", 404);
  const body = await readJson<{
    name?: string;
    subtitle?: string;
    description?: string;
    spec?: string;
    priceLabel?: string;
    imageNote?: string;
    coverUrl?: string | null;
    status?: ContentStatus;
    featured?: boolean;
    translations?: Array<{
      locale: string;
      name: string;
      subtitle?: string;
      description?: string;
      spec?: string;
      priceLabel?: string;
    }>;
  }>(request);
  if (body.status && !canTransitContent(current.status, body.status)) {
    return fail(`Cannot change content status from ${current.status} to ${body.status}`);
  }
  const row = await prisma.content.update({
    where: { id },
    data: {
      name: body.name,
      subtitle: body.subtitle,
      description: body.description,
      spec: body.spec,
      priceLabel: body.priceLabel,
      imageNote: body.imageNote,
      coverUrl: body.coverUrl,
      status: body.status,
      featured: body.featured,
    },
  });
  if (body.translations) {
    for (const item of body.translations) {
      await prisma.contentTranslation.upsert({
        where: { contentId_locale: { contentId: id, locale: item.locale } },
        update: {
          name: item.name,
          subtitle: item.subtitle || "",
          description: item.description || "",
          spec: item.spec || "",
          priceLabel: item.priceLabel || "",
        },
        create: {
          contentId: id,
          locale: item.locale,
          name: item.name,
          subtitle: item.subtitle || "",
          description: item.description || "",
          spec: item.spec || "",
          priceLabel: item.priceLabel || "",
        },
      });
    }
  }
  await invalidatePublicCache();
  return ok(row);
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  await prisma.content.delete({ where: { id } });
  await invalidatePublicCache();
  return ok({ deleted: true });
}
