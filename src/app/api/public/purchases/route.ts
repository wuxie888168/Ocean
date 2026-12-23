import { NextRequest } from "next/server";
import { parseListingFilters } from "@/lib/filters";
import { presentPurchase, queryPurchases } from "@/lib/listings";
import { getViewer } from "@/lib/viewer";
import { getLocale } from "@/lib/i18n";
import { ok } from "@/lib/http";

export async function GET(request: NextRequest) {
  const filters = parseListingFilters(request.nextUrl.searchParams);
  const [{ total, rows }, viewer, locale] = await Promise.all([queryPurchases(filters), getViewer(), getLocale()]);
  return ok({ total, page: filters.page || 1, rows: rows.map((row) => presentPurchase(row, viewer, locale)) });
}
