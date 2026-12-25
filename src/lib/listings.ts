import type { ListingKind, Prisma, VesselListing, ShipType, PurchaseRequest } from "@prisma/client";
import { prisma } from "./prisma";
import { PAGE_SIZE } from "./constants";
import { listingWhere, type ListingFilters } from "./filters";
import {
  canSeeContact,
  canSeeIdentity,
  canSeePrice,
  formatBuildDate,
  formatDimensions,
  maskPrice,
  maskText,
  type Viewer,
} from "./mask";
import { listingCover } from "./media";
import { shipTypeName } from "./ship-types";
import type { Locale } from "./constants";

export type ListingRow = VesselListing & { shipType: ShipType };

function localizeListingTitle(row: ListingRow, locale: Locale) {
  const type = shipTypeName(row.shipType, locale);
  const size = row.dwt != null ? (locale === "CN" ? `${row.dwt}吨` : `${row.dwt} T`) : row.capacityNote;
  if (locale === "CN") {
    if (row.kind === "NEWBUILDING") return `${size}${type}新造出售`.trim();
    if (row.kind === "PROPOSED") return `拟建${size}${type}`.trim();
    return `出售${size}${type}`.trim();
  }
  if (row.kind === "NEWBUILDING") return `${size} ${type} Newbuilding`.trim();
  if (row.kind === "PROPOSED") return `Proposed ${size} ${type}`.trim();
  return `${size} ${type} For Sale`.trim();
}

export function presentListing(row: ListingRow, viewer: Viewer, locale: Locale) {
  const seePrice = canSeePrice(viewer);
  const seeContact = canSeeContact(viewer);
  const seeIdentity = canSeeIdentity(viewer);
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    kind: row.kind,
    status: row.status,
    title: localizeListingTitle(row, locale),
    shipType: shipTypeName(row.shipType, locale),
    shipTypeSlug: row.shipType.slug,
    classSociety: row.classSociety || "-",
    flag: row.flag || "-",
    buildPlace: row.buildPlace || "-",
    buildDate: formatBuildDate(row.buildYear, row.buildMonth),
    dimensions: formatDimensions(row.loa, row.beam, row.depth),
    dwt: row.dwt,
    dwtLabel: row.dwt != null ? `${row.dwt} T` : row.capacityNote || "-",
    teu: row.teu,
    navigationArea: row.navigationArea || "-",
    loa: row.loa,
    beam: row.beam,
    depth: row.depth,
    draft: row.draft,
    gt: row.gt,
    nt: row.nt,
    price: maskPrice(row.priceAmount, row.priceCurrency, seePrice),
    priceAmount: seePrice ? row.priceAmount : null,
    posterRole: row.posterRole,
    vesselName: maskText(row.vesselName, seeIdentity),
    imo: maskText(row.imo, seeIdentity),
    contactName: maskText(row.contactName, seeContact),
    contactPhone: maskText(row.contactPhone, seeContact),
    contactEmail: maskText(row.contactEmail, seeContact),
    operatingStatus: row.operatingStatus,
    maintenance: row.maintenance,
    surveyNote: row.surveyNote,
    remarks: row.remarks,
    coverUrl: listingCover(row.shipType.slug, row.coverUrl, row.kind),
    photos: Array.isArray(row.photos) && row.photos.length ? (row.photos as string[]) : [listingCover(row.shipType.slug, row.coverUrl, row.kind)],
    enginePhotos: Array.isArray((row.extraSpecs as { enginePhotos?: unknown } | null)?.enginePhotos)
      ? ((row.extraSpecs as { enginePhotos: string[] }).enginePhotos)
      : [],
    videos: ((row.extraSpecs as { videos?: Record<string, string> } | null)?.videos || {}) as Record<string, string>,
    certFiles: ((row.extraSpecs as { certFiles?: Record<string, string> } | null)?.certFiles || {}) as Record<string, string>,
    portOfRegistry: String((row.extraSpecs as { portOfRegistry?: string } | null)?.portOfRegistry || ""),
    extraSpecs: row.extraSpecs,
    hasClassCert: row.hasClassCert,
    hasGa: row.hasGa,
    hasOwnership: row.hasOwnership,
    hasNationality: row.hasNationality,
    hasEquipmentList: row.hasEquipmentList,
    viewCount: row.viewCount,
    publishedAt: row.publishedAt,
    memberId: row.memberId,
    rejectReason: row.rejectReason,
  };
}

export function presentPurchase(
  row: PurchaseRequest & { shipType: ShipType },
  viewer: Viewer,
  locale: Locale,
) {
  const seeContact = canSeeContact(viewer);
  const seePrice = canSeePrice(viewer);
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    status: row.status,
    title:
      locale === "CN"
        ? `求购${row.dwtMin || row.dwtMax ? `${row.dwtMin ?? ""}${row.dwtMax ? `-${row.dwtMax}` : ""}吨` : ""}${shipTypeName(row.shipType, locale)}`
        : row.title,
    shipType: shipTypeName(row.shipType, locale),
    shipTypeSlug: row.shipType.slug,
    classSociety: row.classSociety || "-",
    flag: row.flag || "-",
    buildPlace: row.buildPlace || "-",
    yearRange: row.yearFrom || row.yearTo ? `${row.yearFrom ?? "-"} - ${row.yearTo ?? "-"}` : "-",
    dwtRange:
      row.dwtMin || row.dwtMax ? `${row.dwtMin ?? "-"} - ${row.dwtMax ?? "-"} T` : "-",
    navigationArea: row.navigationArea || "-",
    budget: maskPrice(row.budgetAmount, row.budgetCurrency, seePrice || !row.budgetAmount),
    posterRole: row.posterRole,
    remarks: row.remarks,
    contactName: maskText(row.contactName, seeContact),
    contactPhone: maskText(row.contactPhone, seeContact),
    contactEmail: maskText(row.contactEmail, seeContact),
    viewCount: row.viewCount,
    publishedAt: row.publishedAt,
    memberId: row.memberId,
  };
}

async function resolveTypeIds(typeSlug?: string) {
  if (!typeSlug) return undefined;
  const type = await prisma.shipType.findFirst({
    where: { OR: [{ slug: typeSlug }, { code: typeSlug }] },
    include: { children: true },
  });
  if (!type) return [];
  return [type.id, ...type.children.map((child) => child.id)];
}

export async function queryListings(filters: ListingFilters, kinds?: ListingKind[]) {
  const typeIds = await resolveTypeIds(filters.type);
  if (typeIds && typeIds.length === 0) return { total: 0, rows: [] as ListingRow[] };
  const where = {
    ...(listingWhere(filters) as Prisma.VesselListingWhereInput),
    ...(kinds ? { kind: { in: kinds } } : {}),
    ...(typeIds ? { shipTypeId: { in: typeIds } } : {}),
  };
  const page = filters.page || 1;
  const [total, rows] = await Promise.all([
    prisma.vesselListing.count({ where }),
    prisma.vesselListing.findMany({
      where,
      include: { shipType: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { total, rows };
}

export async function queryPurchases(filters: ListingFilters) {
  const typeIds = await resolveTypeIds(filters.type);
  if (typeIds && typeIds.length === 0) return { total: 0, rows: [] };
  const page = filters.page || 1;
  const where: Prisma.PurchaseRequestWhereInput = {
    status: "PUBLISHED",
    ...(typeIds ? { shipTypeId: { in: typeIds } } : {}),
    ...(filters.classSociety ? { classSociety: { contains: filters.classSociety } } : {}),
    ...(filters.buildPlace ? { buildPlace: { contains: filters.buildPlace } } : {}),
    ...(filters.navigationArea ? { navigationArea: filters.navigationArea } : {}),
    ...(filters.q
      ? {
          OR: [{ code: { contains: filters.q } }, { title: { contains: filters.q } }],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.purchaseRequest.count({ where }),
    prisma.purchaseRequest.findMany({
      where,
      include: { shipType: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { total, rows };
}

export async function getPublishedListing(codeOrSlug: string) {
  return prisma.vesselListing.findFirst({
    where: {
      OR: [{ code: codeOrSlug }, { slug: codeOrSlug }],
      status: { in: ["PUBLISHED", "SOLD"] },
    },
    include: { shipType: true },
  });
}

export async function getPublishedPurchase(codeOrSlug: string) {
  return prisma.purchaseRequest.findFirst({
    where: {
      OR: [{ code: codeOrSlug }, { slug: codeOrSlug }],
      status: "PUBLISHED",
    },
    include: { shipType: true },
  });
}

export async function nextCode(prefix: "SS" | "SP" | "SN" | "AC" | "DL" | "SV") {
  const { formatListingCode, nextSeqFromCodes } = await import("./codes");
  if (prefix === "SS" || prefix === "SN") {
    const rows = await prisma.vesselListing.findMany({
      where: { code: { startsWith: prefix } },
      select: { code: true },
    });
    return formatListingCode(prefix, nextSeqFromCodes(rows.map((row) => row.code), prefix));
  }
  if (prefix === "SP") {
    const rows = await prisma.purchaseRequest.findMany({
      where: { code: { startsWith: prefix } },
      select: { code: true },
    });
    return formatListingCode(prefix, nextSeqFromCodes(rows.map((row) => row.code), prefix));
  }
  if (prefix === "AC") {
    const rows = await prisma.auctionLot.findMany({
      where: { code: { startsWith: prefix } },
      select: { code: true },
    });
    return formatListingCode(prefix, nextSeqFromCodes(rows.map((row) => row.code), prefix));
  }
  if (prefix === "DL") {
    const rows = await prisma.dealRecord.findMany({
      where: { code: { startsWith: prefix } },
      select: { code: true },
    });
    return formatListingCode(prefix, nextSeqFromCodes(rows.map((row) => row.code), prefix));
  }
  const rows = await prisma.serviceApplication.findMany({
    where: { code: { startsWith: prefix } },
    select: { code: true },
  });
  return formatListingCode(prefix, nextSeqFromCodes(rows.map((row) => row.code), prefix));
}
