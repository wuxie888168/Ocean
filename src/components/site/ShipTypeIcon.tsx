const ICONS: Record<string, string> = {
  "dry-cargo":
    "M6 28h68l-6 8H14L6 28zm8-4h10v-8H16l-2 8zm14 0h12v-10H28v10zm16 0h12v-10H44v10zm16 0h10l2-8H60v8zM18 16h8v6h-8z",
  tanker:
    "M8 28h64l-5 8H16L8 28zm10-3c0-6 6-10 12-10h20c8 0 14 4 14 10H18zm8-12h6v6h-6zm12 0h6v6h-6zm12 0h6v6h-6zM20 16h10v6H20z",
  dredger:
    "M8 30h52l-4 7H14L8 30zm8-4h28v-8H20l-4 8zm32-2 14-12 4 3-12 11h8v4H48v-6zM18 16h8v6h-8zm36-10 8 2-2 4-8-2z",
  "reefer-group":
    "M7 28h66l-6 8H15L7 28zm9-4h40v-9H20l-4 9zm6-12h8v6h-8zm28-2 8 4v4h-8v-8zM24 18h6v4h-6zm10 0h6v4h-6z",
  "floating-crane":
    "M8 30h58l-4 7H14L8 30zm10-4h28v-6H22l-4 6zm30-8 16-12 3 3-14 12h9v4H48v-7zM20 16h8v5h-8z",
  "floating-dock-group":
    "M10 22h8v14h44V22h8v18H10V22zm12 4h36v8H22v-8zM18 16h10v6H18zm34 0h10v6H52z",
  barge:
    "M6 28h70l-5 8H12L6 28zm10-3h50v-7H20l-4 7zm8-10h8v5h-8z",
  offshore:
    "M8 29h62l-5 8H15L8 29zm10-4h22v-8H22l-4 8zm26-2h16l4 6H44v-6zM20 15h10v6H20zm28 2h8v5h-8z",
  tug:
    "M10 29h52l-6 8H18L10 29zm8-4h18v-9H22l-4 9zm22-1h14l4 5H40v-5zM24 14h8v6h-8z",
  passenger:
    "M8 29h64l-6 8H16L8 29zm8-4h48v-10H20l-4 10zm6-12h8v5h-8zm12 2h6v4h-6zm10 0h6v4h-6zm10 0h6v4h-6z",
  "sand-carrier":
    "M7 29h66l-6 8H15L7 29zm9-4h36v-8H20l-4 8zm40-10 10 8v6H56v-8l-4-6h4zM18 16h8v5h-8z",
  "scrap-group":
    "M8 29h62l-6 8H16L8 29zm10-4h30v-8H22l-4 8zm34-1h12l3 5H52v-5zM20 16h8v5h-8zm28-4 6 3-2 4-6-3z",
  "other-types":
    "M8 29h64l-6 8H16L8 29zm10-4h28v-9H22l-4 9zm32-2h14l4 6H50v-6zM20 15h10v6H20z",
};

export function ShipTypeIcon({ slug }: { slug: string }) {
  return (
    <svg className="ship-type-icon" viewBox="0 0 80 40" aria-hidden="true">
      <path d={ICONS[slug] || ICONS["other-types"]} />
    </svg>
  );
}
