import { requireActiveMember } from "@/lib/member-guard";
import { fail, ok } from "@/lib/http";
import { saveMemberFile, type UploadKind } from "@/lib/uploads";

export async function POST(request: Request) {
  const member = await requireActiveMember();
  if (!member) return fail("Unauthorized", 401);
  const form = await request.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") || "image") as UploadKind;
  if (!(file instanceof File)) return fail("File is required");
  if (!["image", "doc", "video"].includes(kind)) return fail("Invalid upload kind");
  try {
    const url = await saveMemberFile(file, `ship-${member.id.slice(-6)}`, kind);
    return ok({ url }, 201);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Upload failed");
  }
}
