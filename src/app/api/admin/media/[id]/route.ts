import { unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(["ADMINISTRATOR", "EDITOR"]);
  if (!session) return fail("Unauthorized", 401);
  const { id } = await ctx.params;
  const row = await prisma.media.findUnique({ where: { id } });
  if (!row) return fail("Not found", 404);
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  const filename = row.url.replace("/uploads/", "");
  try {
    await unlink(path.join(uploadDir, filename));
  } catch {
    // file may already be gone
  }
  await prisma.media.delete({ where: { id } });
  return ok({ deleted: true });
}
