import { NextRequest } from "next/server";
import type { ListingKind } from "@prisma/client";
import { parseListingFilters } from "@/lib/filters";
import { presentListing, queryListings } from "@/lib/listings";
import { getViewer } from "@/lib/viewer";
import { getLocale } from "@/lib/i18n";
import { ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const filters = parseListingFilters(request.nextUrl.searchParams);
  const kind = request.nextUrl.searchParams.get("kind");
  const kinds: ListingKind[] =
    kind === "NEWBUILDING" || kind === "PROPOSED" || kind === "SECOND_HAND" ? [kind] : ["SECOND_HAND"];
  const [{ total, rows }, viewer, locale] = await Promise.all([
    queryListings(filters, [...kinds]),
    getViewer(),
    getLocale(),
  ]);
  return ok({ total, page: filters.page || 1, rows: rows.map((row) => presentListing(row, viewer, locale)) });
}
