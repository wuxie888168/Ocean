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
  const inquiries = await prisma.inquiry.findMany({
    where: { OR: [{ memberId: member.id }, { email: member.email }] },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.memberTitle}</h1>
        <p>
          {member.name} · {member.email} · {member.code} · {dict.memberLevel[member.level]} · {dict.kycStatus[member.kycStatus]}
        </p>
        <div className="member-nav">
          <Link href="/member/listings">{dict.myListings}</Link>
          <Link href="/member/purchases">{dict.myPurchases}</Link>
          <Link href="/member/auctions">{dict.myAuctions}</Link>
          <Link href="/member/kyc">{dict.myKyc}</Link>
          <Link href="/sell">{dict.sellShips}</Link>
          <Link href="/buy">{dict.buyShips}</Link>
        </div>
        <h3>{dict.myInquiries}</h3>
        {inquiries.length ? (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>{dict.fields.title}</th>
                  <th>{dict.statusLabel}</th>
                  <th>{dict.cols.date}</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((row) => (
                  <tr key={row.id}>
                    <td>{row.code}</td>
                    <td>{row.targetName || "-"}</td>
                    <td>{dict.inquiryStatus[row.status as keyof typeof dict.inquiryStatus] || row.status}</td>
                    <td>{row.createdAt.toISOString().slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{dict.empty}</div>
        )}
      </div>
    </div>
  );
}
