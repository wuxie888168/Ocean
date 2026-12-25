import type { PosterRole } from "@prisma/client";
import { extraFieldsFor, mapPosterRole, VIDEO_SLOTS } from "./listing-fields";
import { asUploadUrls, isSafeUploadUrl } from "./uploads";

export function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function asRecord(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function parseListingPayload(body: Record<string, unknown>, parentSlug?: string | null) {
  const photos = asUploadUrls(body.photos);
  const extra = asRecord(body.extraSpecs);
  const enginePhotos = asUploadUrls(extra.enginePhotos, 8);
  const certRaw = asRecord(extra.certFiles);
  const certFiles = Object.fromEntries(
    Object.entries(certRaw).filter((entry): entry is [string, string] => isSafeUploadUrl(entry[1])),
  );
  const videoRaw = asRecord(extra.videos);
  const videos = Object.fromEntries(
    VIDEO_SLOTS.filter((key) => isSafeUploadUrl(videoRaw[key])).map((key) => [key, String(videoRaw[key])]),
  );
  const extras: Record<string, string> = {};
  for (const field of extraFieldsFor(parentSlug)) {
    const value = extra[field.key];
    if (value != null && String(value).trim()) extras[field.key] = String(value).trim();
  }
  const publisherRole = String(extra.publisherRole || body.posterRole || "SHIPOWNER");
  return {
    photos,
    coverUrl: isSafeUploadUrl(body.coverUrl) ? body.coverUrl : photos[0] || null,
    extraSpecs: {
      enginePhotos,
      certFiles,
      videos,
      portOfRegistry: String(extra.portOfRegistry || ""),
      publisherRole,
      ...extras,
    },
    posterRole: mapPosterRole(publisherRole) as PosterRole,
    hasClassCert: Boolean(body.hasClassCert) || Boolean(certFiles.registry),
    hasGa: Boolean(body.hasGa) || Boolean(certFiles.ga),
    hasOwnership: Boolean(body.hasOwnership) || Boolean(certFiles.ownership),
    hasNationality: Boolean(body.hasNationality) || Boolean(certFiles.nationality),
    hasEquipmentList: Boolean(body.hasEquipmentList) || Boolean(certFiles.equipment),
  };
}

export function validateSubmit(body: Record<string, unknown>, parsed: ReturnType<typeof parseListingPayload>, parentSlug?: string | null) {
  if (!body.shipTypeId) return "Ship type is required";
  if (!String(body.vesselName || "").trim()) return "Ship name is required";
  if (!String(body.classSociety || "").trim()) return "Class is required";
  if (!String(body.flag || "").trim()) return "Flag is required";
  if (!String(body.buildPlace || "").trim()) return "Built place is required";
  if (!asNumber(body.buildYear)) return "Built date is required";
  if (!String(body.navigationArea || "").trim()) return "Navigation area is required";
  if (asNumber(body.priceAmount) == null) return "Expected price is required";
  if (asNumber(body.loa) == null || asNumber(body.beam) == null || asNumber(body.depth) == null || asNumber(body.draft) == null) {
    return "Principal dimensions are required";
  }
  if (asNumber(body.dwt) == null) return "DWT is required";
  for (const field of extraFieldsFor(parentSlug)) {
    if (field.required && !parsed.extraSpecs[field.key as keyof typeof parsed.extraSpecs]) {
      return `${field.key} is required`;
    }
  }
  if (!parsed.extraSpecs.certFiles || !(parsed.extraSpecs.certFiles as Record<string, string>).registry) {
    return "Class certificate is required";
  }
  if (!parsed.photos.length) return "Please upload at least one ship photo";
  return null;
}
