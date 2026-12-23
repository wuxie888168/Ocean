import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { KycForm } from "@/components/site/KycForm";

export default async function MemberKycPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  const dict = t(await getLocale());
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  return (
    <div className="shell">
      <div className="panel narrow wide">
        <h1>{dict.myKyc}</h1>
        <p>
          {member ? dict.kycStatus[member.kycStatus] : ""} · {member ? dict.memberLevel[member.level] : ""}
        </p>
        <KycForm dict={dict} />
      </div>
    </div>
  );
}
