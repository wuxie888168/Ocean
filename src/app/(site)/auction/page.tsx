import { ClickableRow } from "@/components/site/ClickableRow";
import { prisma } from "@/lib/prisma";
import { refreshOpenAuctions } from "@/lib/auction";
import { formatBuildDate, formatDimensions } from "@/lib/mask";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { shipTypeName } from "@/lib/ship-types";

export default async function AuctionPage() {
  await guardPublicAccess();
  await refreshOpenAuctions();
  const locale = await getLocale();
  const dict = t(locale);
  const rows = await prisma.auctionLot.findMany({
    where: { status: { in: ["OPEN", "CLOSED", "WON", "FAILED"] } },
    include: { shipType: true },
    orderBy: { endAt: "desc" },
  });
  return (
    <div className="shell">
      <h1>{dict.nav.auction}</h1>
      <div className="panel">
        <h3>{dict.auctionProcess}</h3>
        <p>1. {dict.applyBid} → 2. {dict.deposit} → 3. {dict.bidNow} → 4. {dict.closed}</p>
      </div>
      <div className="panel tablewrap ship-table">
        <table>
          <thead>
            <tr>
              <th>{dict.cols.shipType}</th>
              <th>{dict.cols.classSociety}</th>
              <th>{dict.cols.flag}</th>
              <th>{dict.cols.buildPlace}</th>
              <th>{dict.cols.buildDate}</th>
              <th>{dict.cols.dimensions}</th>
              <th>{dict.cols.startPrice}</th>
              <th>{dict.cols.status}</th>
              <th>{dict.cols.auctionNo}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <ClickableRow key={row.id} href={`/auction/${row.code}`}>
                <td>{shipTypeName(row.shipType, locale)}</td>
                <td>{row.classSociety}</td>
                <td>{row.flag}</td>
                <td>{row.buildPlace}</td>
                <td>{formatBuildDate(row.buildYear, row.buildMonth)}</td>
                <td>{formatDimensions(row.loa, row.beam, row.depth)}</td>
                <td>
                  {row.currency} {row.startPrice.toLocaleString()}
                </td>
                <td>{dict.listingStatus[row.status as keyof typeof dict.listingStatus] || row.status}</td>
                <td>{row.code}</td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
