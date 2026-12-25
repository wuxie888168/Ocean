import { prisma } from "./prisma";
import { shipTypeName } from "./ship-types";
import type { Locale } from "./constants";

export async function listShipTypeOptions(locale: Locale) {
  const rows = await prisma.shipType.findMany({
    where: { parentId: { not: null } },
    orderBy: [{ sortOrder: "asc" }],
  });
  return rows.map((row) => ({ slug: row.slug, name: shipTypeName(row, locale), id: row.id }));
}

export async function listParentShipTypes(locale: Locale) {
  const rows = await prisma.shipType.findMany({
    where: { parentId: null },
    include: { children: { orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: shipTypeName(row, locale),
    children: row.children.map((child) => ({
      id: child.id,
      slug: child.slug,
      name: shipTypeName(child, locale),
    })),
  }));
}
