const TYPE_COVERS: Record<string, string> = {
  "bulk-carrier": "/media/ship-bulk.jpg",
  "general-cargo": "/media/ship-bulk.jpg",
  "general-dry-cargo": "/media/ship-bulk.jpg",
  mpp: "/media/ship-bulk.jpg",
  "container-ship": "/media/ship-container.jpg",
  roro: "/media/ship-container.jpg",
  "product-tanker": "/media/ship-tanker.jpg",
  "crude-tanker": "/media/ship-tanker.jpg",
  "chemical-tanker": "/media/ship-tanker.jpg",
  lng: "/media/ship-tanker.jpg",
  lpg: "/media/ship-tanker.jpg",
  "bunkering-ship": "/media/ship-tanker.jpg",
  "deck-barge": "/media/ship-barge.jpg",
  "split-hopper": "/media/ship-barge.jpg",
  "non-propelled-barge": "/media/ship-barge.jpg",
  "accommodation-barge": "/media/ship-barge.jpg",
  "harbor-tug": "/media/ship-tug.jpg",
  "ocean-tug": "/media/ship-tug.jpg",
  "coastal-tug": "/media/ship-tug.jpg",
  ahts: "/media/ship-tug.jpg",
  psv: "/media/ship-tug.jpg",
};

const NEWS_COVERS = [
  "/media/hero-ocean.jpg",
  "/media/ship-bulk.jpg",
  "/media/ship-tanker.jpg",
  "/media/ship-container.jpg",
  "/media/ship-newbuild.jpg",
  "/media/banner-channel.jpg",
];

export function newsCover(coverUrl?: string | null, index = 0) {
  if (coverUrl) return coverUrl;
  return NEWS_COVERS[index % NEWS_COVERS.length];
}

export function listingCover(typeSlug?: string | null, coverUrl?: string | null, kind?: string | null) {
  if (coverUrl) return coverUrl;
  if (kind === "NEWBUILDING" || kind === "PROPOSED") return "/media/ship-newbuild.jpg";
  if (typeSlug && TYPE_COVERS[typeSlug]) return TYPE_COVERS[typeSlug];
  return "/media/ship-bulk.jpg";
}
