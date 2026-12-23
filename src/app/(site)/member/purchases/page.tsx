import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function MemberPurchasesPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  const dict = t(await getLocale());
  const rows = await prisma.purchaseRequest.findMany({
    where: { memberId: session.memberId },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="shell">
      <div className="panel">
        <div className="toolbar">
          <h1>{dict.myPurchases}</h1>
          <Link className="btn" href="/buy">{dict.publishPurchase}</Link>
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>No.</th><th>Title</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.title}</td>
                  <td>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
