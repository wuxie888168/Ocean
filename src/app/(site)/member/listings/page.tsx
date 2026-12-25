import Link from "next/link";
import { redirect } from "next/navigation";
import { ClickableRow } from "@/components/site/ClickableRow";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function MemberListingsPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  const dict = t(await getLocale());
  const rows = await prisma.vesselListing.findMany({
    where: { memberId: session.memberId },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="shell">
      <div className="panel">
        <div className="toolbar">
          <h1>{dict.myListings}</h1>
          <Link className="btn" href="/sell">{dict.publishSale}</Link>
        </div>
        <div className="tablewrap ship-table">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>{dict.fields.title}</th>
                <th>{dict.statusLabel}</th>
                <th>{dict.fields.remarks}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const editable = ["DRAFT", "REJECTED", "PENDING"].includes(row.status);
                const href = row.status === "PUBLISHED" ? `/listing/${row.code}` : editable ? `/sell/${row.id}` : `/listing/${row.code}`;
                return (
                  <ClickableRow key={row.id} href={href}>
                    <td>{row.code}</td>
                    <td>{row.title}</td>
                    <td>{dict.listingStatus[row.status as keyof typeof dict.listingStatus] || row.status}</td>
                    <td>{row.rejectReason || "-"}</td>
                    <td>
                      {editable ? <Link href={`/sell/${row.id}`}>{dict.editListing}</Link> : dict.viewDetail}
                    </td>
                  </ClickableRow>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
