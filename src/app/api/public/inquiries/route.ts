import { prisma } from "@/lib/prisma";
import { getMemberSession, nextInquiryCode } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { getMemberAccess } from "@/lib/settings";

export async function POST(request: Request) {
  const access = await getMemberAccess();
  const member = await getMemberSession();
  if (!access.guestInquiry && !member) return fail("Login required to submit inquiry", 401);
  const body = await readJson<{
    name?: string;
    company?: string;
    country?: string;
    phone?: string;
    whatsapp?: string;
    email?: string;
    message?: string;
    targetName?: string;
    targetCode?: string;
    targetType?: "LISTING" | "PURCHASE" | "AUCTION" | "SERVICE" | "GENERAL";
  }>(request);
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const message = body.message?.trim();
  if (!name || !email || !message) return fail("Name, email and message are required");
  const inquiry = await prisma.inquiry.create({
    data: {
      code: await nextInquiryCode(),
      name,
      email,
      company: body.company || "",
      country: body.country || "",
      phone: body.phone || "",
      whatsapp: body.whatsapp || "",
      message,
      targetType: body.targetType || "GENERAL",
      targetName: body.targetName || "",
      targetCode: body.targetCode || "",
      memberId: member?.memberId,
    },
  });
  return ok({ code: inquiry.code, id: inquiry.id });
}
