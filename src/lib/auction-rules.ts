export function canPlaceBid(input: {
  lotStatus: string;
  endAt: Date;
  now?: Date;
  applicationStatus?: string | null;
  amount: number;
  currentPrice: number;
}) {
  const now = input.now ?? new Date();
  if (input.lotStatus !== "OPEN") return { ok: false, error: "Auction is not open" };
  if (now > input.endAt) return { ok: false, error: "Auction has closed" };
  if (input.applicationStatus !== "DEPOSIT_CONFIRMED") {
    return { ok: false, error: "Deposit must be confirmed before bidding" };
  }
  if (!(input.amount > input.currentPrice)) {
    return { ok: false, error: "Bid must be higher than current price" };
  }
  return { ok: true as const };
}

export function resolveAuctionClose(input: {
  status: string;
  endAt: Date;
  bidCount: number;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  if (input.status !== "OPEN" || now <= input.endAt) return input.status;
  return input.bidCount > 0 ? "WON" : "FAILED";
}
