import { describe, expect, it } from "vitest";
import { canSeeContact, canSeePrice, maskPrice, maskText } from "../src/lib/mask";
import { formatListingCode, nextSeqFromCodes } from "../src/lib/codes";
import { canTransitListing, listingWhere, parseListingFilters } from "../src/lib/filters";
import { canTransitInquiry, canTransitKyc, canTransitPurchase, nextListingStatuses } from "../src/lib/status";
import { canPlaceBid, resolveAuctionClose } from "../src/lib/auction-rules";

describe("masking", () => {
  it("hides price and contact for guests and basic members", () => {
    expect(maskPrice(1000, "USD", canSeePrice(null))).toBe("***");
    expect(maskText("0917", canSeeContact({ memberId: "1", level: "BASIC", status: "ACTIVE" }))).toBe("***");
  });

  it("shows contact for intermediate members and price for VIP", () => {
    expect(canSeeContact({ memberId: "1", level: "INTERMEDIATE", status: "ACTIVE" })).toBe(true);
    expect(canSeePrice({ memberId: "1", level: "INTERMEDIATE", status: "ACTIVE" })).toBe(false);
    expect(canSeePrice({ memberId: "1", level: "VIP", status: "ACTIVE" })).toBe(true);
  });
});

describe("codes and filters", () => {
  it("formats listing codes", () => {
    expect(formatListingCode("SS", 10001)).toBe("SS10001");
    expect(nextSeqFromCodes(["SS10001", "SS10008"], "SS")).toBe(10009);
  });

  it("parses listing filters and builds where clause", () => {
    const filters = parseListingFilters(new URLSearchParams("q=5000&type=bulk-carrier&dwtMin=4000&page=2"));
    expect(filters.q).toBe("5000");
    expect(filters.dwtMin).toBe(4000);
    expect(filters.page).toBe(2);
    const where = listingWhere(filters) as { dwt?: { gte?: number }; OR?: unknown[] };
    expect(where.dwt?.gte).toBe(4000);
    expect(where.OR?.length).toBeGreaterThan(0);
  });

  it("allows review status transitions", () => {
    expect(canTransitListing("PENDING", "PUBLISHED")).toBe(true);
    expect(canTransitListing("DRAFT", "SOLD")).toBe(false);
    expect(nextListingStatuses("PENDING")).toEqual(["PUBLISHED", "REJECTED", "DRAFT"]);
    expect(canTransitPurchase("PENDING", "SOLD")).toBe(false);
    expect(canTransitPurchase("PUBLISHED", "CLOSED")).toBe(true);
    expect(canTransitInquiry("NEW", "COMPLETED")).toBe(false);
    expect(canTransitInquiry("NEW", "PROCESSING")).toBe(true);
    expect(canTransitKyc("PENDING", "APPROVED")).toBe(true);
    expect(canTransitKyc("NONE", "APPROVED")).toBe(false);
  });
});

describe("auction rules", () => {
  it("rejects bids without confirmed deposit or insufficient amount", () => {
    const endAt = new Date(Date.now() + 3600000);
    expect(canPlaceBid({ lotStatus: "OPEN", endAt, applicationStatus: "PENDING", amount: 10, currentPrice: 5 }).ok).toBe(false);
    expect(canPlaceBid({ lotStatus: "OPEN", endAt, applicationStatus: "DEPOSIT_CONFIRMED", amount: 5, currentPrice: 5 }).ok).toBe(false);
    expect(canPlaceBid({ lotStatus: "OPEN", endAt, applicationStatus: "DEPOSIT_CONFIRMED", amount: 6, currentPrice: 5 }).ok).toBe(true);
  });

  it("closes auctions after end time", () => {
    const endAt = new Date(Date.now() - 1000);
    expect(resolveAuctionClose({ status: "OPEN", endAt, bidCount: 2 })).toBe("WON");
    expect(resolveAuctionClose({ status: "OPEN", endAt, bidCount: 0 })).toBe("FAILED");
  });
});
