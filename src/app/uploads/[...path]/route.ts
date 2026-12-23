import { readFile } from "fs/promises";
import path from "path";
import { fail } from "@/lib/http";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

export async function GET(_request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params;
  const filename = parts.join("/");
  if (filename.includes("..")) return fail("Invalid path", 400);
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  try {
    const data = await readFile(path.join(uploadDir, filename));
    const ext = path.extname(filename).toLowerCase();
    return new Response(data, {
      headers: { "Content-Type": TYPES[ext] || "application/octet-stream" },
    });
  } catch {
    return fail("Not found", 404);
  }
}
