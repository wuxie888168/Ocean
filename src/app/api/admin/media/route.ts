import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "video/mp4"]);

export async function GET() {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const rows = await prisma.media.findMany({ orderBy: { createdAt: "desc" } });
  return ok(rows);
}

export async function POST(request: Request) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail("File is required");
  if (!ALLOWED.has(file.type)) return fail("Only JPG / PNG / WebP / MP4 are allowed");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || ".bin";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes);
  const row = await prisma.media.create({
    data: {
      filename: file.name,
      url: `/uploads/${filename}`,
      mimeType: file.type,
      size: bytes.length,
      altText: String(form.get("altText") || ""),
      module: String(form.get("module") || ""),
    },
  });
  return ok(row, 201);
}
