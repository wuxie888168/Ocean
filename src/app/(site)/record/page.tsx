import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";
import { canSeePrice, maskPrice } from "@/lib/mask";

export default async function RecordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const raw = await searchParams;
  const scope = raw.scope === "DOMESTIC" || raw.scope === "INTERNATIONAL" ? raw.scope : undefined;
  const viewer = await getViewer();
  const [rows, reports] = await Promise.all([
    prisma.dealRecord.findMany({
      where: scope ? { scope } : {},
      orderBy: { dealDate: "desc" },
    }),
    prisma.dealReport.findMany({ orderBy: { publishedAt: "desc" } }),
  ]);
  return (
    <div className="shell">
      <h1>{dict.nav.record}</h1>
      <div className="type-tabs">
        <Link href="/record" className={!scope ? "active" : ""}>
          {dict.all}
        </Link>
        <Link href="/record?scope=DOMESTIC" className={scope === "DOMESTIC" ? "active" : ""}>
          {dict.domestic}
        </Link>
        <Link href="/record?scope=INTERNATIONAL" className={scope === "INTERNATIONAL" ? "active" : ""}>
          {dict.international}
        </Link>
      </div>
      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>{dict.cols.owner}</th>
              <th>{dict.cols.shipName}</th>
              <th>{dict.cols.shipType}</th>
              <th>{dict.cols.particulars}</th>
              <th>{dict.cols.buyer}</th>
              <th>{dict.cols.seller}</th>
              <th>{dict.cols.dealPrice}</th>
              <th>{dict.cols.date}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.ownerCountry}</td>
                <td>{canSeePrice(viewer) ? row.shipName : "***"}</td>
                <td>{row.shipType}</td>
                <td>{row.particulars}</td>
                <td>{row.buyerCountry}</td>
                <td>{row.sellerCountry}</td>
                <td>{maskPrice(row.priceAmount, row.priceCurrency, canSeePrice(viewer))}</td>
                <td>{row.dealDate.toISOString().slice(0, 7)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h2>{dict.reports}</h2>
        {reports.map((report) => (
          <p key={report.id}>
            {locale === "CN" ? report.titleZh || report.title : report.title} · {report.period}
          </p>
        ))}
      </div>
    </div>
  );
}
