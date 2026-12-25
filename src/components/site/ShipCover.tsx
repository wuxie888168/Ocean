import { listingCover } from "@/lib/media";

export function ShipCover({
  typeSlug,
  coverUrl,
  kind,
  alt,
  tall,
}: {
  typeSlug?: string | null;
  coverUrl?: string | null;
  kind?: string | null;
  alt: string;
  tall?: boolean;
}) {
  return (
    <div className={`ship-cover${tall ? " tall" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={listingCover(typeSlug, coverUrl, kind)} alt={alt} />
    </div>
  );
}
