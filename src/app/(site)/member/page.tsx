import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function MemberPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  const dict = t(await getLocale());
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member) redirect("/login");
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.memberTitle}</h1>
        <p>
          {member.name} · {member.email} · {member.code} · {dict.memberLevel[member.level]} · {member.kycStatus}
        </p>
        <div className="member-nav">
          <Link href="/member/listings">{dict.myListings}</Link>
          <Link href="/member/purchases">{dict.myPurchases}</Link>
          <Link href="/member/auctions">{dict.myAuctions}</Link>
          <Link href="/member/kyc">{dict.myKyc}</Link>
          <Link href="/sell">{dict.sellShips}</Link>
          <Link href="/buy">{dict.buyShips}</Link>
        </div>
      </div>
    </div>
  );
}
