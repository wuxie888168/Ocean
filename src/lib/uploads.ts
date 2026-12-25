import { mkdir, writeFile } from "fs/promises";
import path from "path";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DOC_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const VIDEO_TYPES = new Set(["video/mp4"]);
const SAFE_UPLOAD = /^\/uploads\/[A-Za-z0-9._-]+$/;

export type UploadKind = "image" | "doc" | "video";

export function isSafeUploadUrl(url: unknown): url is string {
  return typeof url === "string" && SAFE_UPLOAD.test(url);
}

export function asUploadUrls(value: unknown, limit = 20) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isSafeUploadUrl))].slice(0, limit);
}

function extensionFor(file: File) {
  if (file.type === "image/png") return ".png";
  if (file.type === "image/webp") return ".webp";
  if (file.type === "application/pdf") return ".pdf";
  if (file.type === "video/mp4") return ".mp4";
  return ".jpg";
}

export async function saveMemberFile(file: File, prefix: string, kind: UploadKind = "image") {
  const allowed = kind === "video" ? VIDEO_TYPES : kind === "doc" ? DOC_TYPES : IMAGE_TYPES;
  if (!allowed.has(file.type)) {
    throw new Error(kind === "video" ? "Only MP4 videos are allowed" : kind === "doc" ? "Only JPG / PNG / WebP / PDF are allowed" : "Only JPG / PNG / WebP are allowed");
  }
  const max = kind === "video" ? 40 * 1024 * 1024 : 8 * 1024 * 1024;
  if (file.size > max) throw new Error("File is too large");
  const filename = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extensionFor(file)}`;
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${filename}`;
}

export async function saveMemberImage(file: File, prefix: string) {
  return saveMemberFile(file, prefix, "image");
}
