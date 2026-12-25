import Link from "next/link";
import { redirect } from "next/navigation";
import { ClickableRow } from "@/components/site/ClickableRow";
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
        <div className="tablewrap ship-table">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>{dict.fields.title}</th>
                <th>{dict.statusLabel}</th>
                <th>{dict.fields.remarks}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) =>
                row.status === "PUBLISHED" ? (
                  <ClickableRow key={row.id} href={`/purchase/${row.code}`}>
                    <td>{row.code}</td>
                    <td>{row.title}</td>
                    <td>{dict.listingStatus[row.status as keyof typeof dict.listingStatus] || row.status}</td>
                    <td>{row.rejectReason || "-"}</td>
                  </ClickableRow>
                ) : (
                  <tr key={row.id}>
                    <td>{row.code}</td>
                    <td>{row.title}</td>
                    <td>{dict.listingStatus[row.status as keyof typeof dict.listingStatus] || row.status}</td>
                    <td>{row.rejectReason || "-"}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
