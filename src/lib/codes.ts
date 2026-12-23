export type ListingPrefix = "SS" | "SP" | "SN" | "AC" | "DL" | "SV";

export function formatListingCode(prefix: ListingPrefix, seq: number) {
  return `${prefix}${String(seq).padStart(5, "0")}`;
}

export function nextSeqFromCodes(codes: string[], prefix: string) {
  const nums = codes
    .filter((code) => code.startsWith(prefix))
    .map((code) => Number(code.slice(prefix.length)))
    .filter((num) => Number.isFinite(num));
  return (nums.length ? Math.max(...nums) : 10000) + 1;
}

export function slugFromCode(code: string) {
  return code.toLowerCase();
}
