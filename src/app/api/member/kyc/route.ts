import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireActiveMember } from "@/lib/member-guard";
import { fail, ok } from "@/lib/http";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export async function POST(request: Request) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail("File is required");
  if (!ALLOWED.has(file.type)) return fail("Only JPG / PNG / WebP / PDF are allowed");
  if (file.size > 8 * 1024 * 1024) return fail("File is too large");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || ".bin";
  const filename = `kyc-${Date.now()}${ext}`;
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes);
  const updated = await prisma.member.update({
    where: { id: member.id },
    data: { kycDocUrl: `/uploads/${filename}`, kycStatus: "PENDING" },
  });
  return ok({ kycStatus: updated.kycStatus });
}
