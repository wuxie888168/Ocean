import { issueEmailCode } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

export async function POST(request: Request) {
  try {
    const access = await getMemberAccess();
    if (!access.emailCodeEnabled) return fail("Email verification is disabled", 403);
    const body = await readJson<{ email?: string; purpose?: string }>(request);
    const email = body.email?.trim().toLowerCase();
    const purpose = body.purpose || "register";
    if (!email || !email.includes("@")) return fail("Valid email is required");
    const mail = await issueEmailCode(email, purpose);
    return ok({
      sent: true,
      delivered: mail.delivered,
      preview: process.env.NODE_ENV !== "production" ? mail.preview : undefined,
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Failed to send code");
  }
}
