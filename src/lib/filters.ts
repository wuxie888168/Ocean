export type ListingFilters = {
  q?: string;
  type?: string;
  classSociety?: string;
  flag?: string;
  buildPlace?: string;
  yearFrom?: number;
  yearTo?: number;
  dwtMin?: number;
  dwtMax?: number;
  navigationArea?: string;
  posterRole?: string;
  kind?: string;
  page?: number;
};

function num(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseListingFilters(params: URLSearchParams): ListingFilters {
  return {
    q: params.get("q")?.trim() || undefined,
    type: params.get("type")?.trim() || undefined,
    classSociety: params.get("class")?.trim() || undefined,
    flag: params.get("flag")?.trim() || undefined,
    buildPlace: params.get("place")?.trim() || undefined,
    yearFrom: num(params.get("yearFrom")),
    yearTo: num(params.get("yearTo")),
    dwtMin: num(params.get("dwtMin")),
    dwtMax: num(params.get("dwtMax")),
    navigationArea: params.get("area")?.trim() || undefined,
    posterRole: params.get("poster")?.trim() || undefined,
    kind: params.get("kind")?.trim() || undefined,
    page: Math.max(1, num(params.get("page")) || 1),
  };
}

export function listingWhere(filters: ListingFilters, publishedOnly = true) {
  const where: Record<string, unknown> = {};
  if (publishedOnly) where.status = { in: ["PUBLISHED", "SOLD"] };
  if (filters.kind) where.kind = filters.kind;
  if (filters.classSociety) where.classSociety = { contains: filters.classSociety };
  if (filters.flag) where.flag = filters.flag;
  if (filters.buildPlace) where.buildPlace = filters.buildPlace;
  if (filters.navigationArea) where.navigationArea = filters.navigationArea;
  if (filters.posterRole) where.posterRole = filters.posterRole;
  if (filters.yearFrom || filters.yearTo) {
    where.buildYear = {
      ...(filters.yearFrom ? { gte: filters.yearFrom } : {}),
      ...(filters.yearTo ? { lte: filters.yearTo } : {}),
    };
  }
  if (filters.dwtMin || filters.dwtMax) {
    where.dwt = {
      ...(filters.dwtMin ? { gte: filters.dwtMin } : {}),
      ...(filters.dwtMax ? { lte: filters.dwtMax } : {}),
    };
  }
  if (filters.q) {
    const q = filters.q;
    const dwt = Number(q.replace(/[^\d.]/g, ""));
    where.OR = [
      { code: { contains: q } },
      { title: { contains: q } },
      { capacityNote: { contains: q } },
      ...(Number.isFinite(dwt) && dwt > 0 ? [{ dwt }] : []),
    ];
  }
  return where;
}

export function canTransitListing(from: string, to: string) {
  const allowed: Record<string, string[]> = {
    DRAFT: ["PENDING", "DISABLED"],
    PENDING: ["PUBLISHED", "REJECTED", "DRAFT"],
    PUBLISHED: ["SOLD", "DISABLED", "PENDING"],
    REJECTED: ["PENDING", "DRAFT", "DISABLED"],
    SOLD: ["PUBLISHED", "DISABLED"],
    DISABLED: ["DRAFT", "PUBLISHED"],
  };
  return allowed[from]?.includes(to) ?? false;
}
