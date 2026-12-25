const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

async function check(path, expectText) {
  const response = await fetch(`${BASE}${path}`);
  const html = await response.text();
  if (!response.ok) throw new Error(`${path} -> ${response.status}`);
  if (expectText && !html.includes(expectText)) throw new Error(`${path} missing ${expectText}`);
  console.log("ok", path);
}

const pages = [
  ["/", "To sell ships"],
  ["/sale?type=bulk-carrier", "SS10001"],
  ["/sale", "SS10001"],
  ["/listing/SS10001", "***"],
  ["/purchase", "SP10001"],
  ["/purchase/SP10001", "SP10001"],
  ["/newbuilding", "SN10001"],
  ["/record", "Bulk Carrier"],
  ["/auction", "AC10001"],
  ["/auction/AC10001", "AC10001"],
  ["/services", "Valuation"],
  ["/services/valuation", "Valuation"],
  ["/news", "bulk carrier"],
  ["/conference", "Conference"],
  ["/help", "Help"],
  ["/about", "Ocean Marine"],
  ["/login", "Sign In"],
];

for (const [path, text] of pages) {
  await check(path, text);
}

const listing = await fetch(`${BASE}/api/public/listings/SS10001`).then((res) => res.json());
if (listing.data.price !== "***") throw new Error("guest price not masked");
console.log("e2e passed");
