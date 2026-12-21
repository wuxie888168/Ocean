import nodemailer from "nodemailer";

export async function sendVerificationEmail(to: string, code: string, purpose: string) {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.log(`[mail:dev] ${purpose} code for ${to}: ${code}`);
    return { delivered: false, preview: code };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Ocean Marine <noreply@oceanmarine.example>",
    to,
    subject: `Ocean Marine verification code: ${code}`,
    text: `Your ${purpose} verification code is ${code}. It expires in 10 minutes.`,
  });
  return { delivered: true };
}
