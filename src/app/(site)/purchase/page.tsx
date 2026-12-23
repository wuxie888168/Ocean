import Link from "next/link";
import { FilterBar } from "@/components/site/FilterBar";
import { Pager } from "@/components/site/Pager";
import { PAGE_SIZE } from "@/lib/constants";
import { parseListingFilters } from "@/lib/filters";
import { presentPurchase, queryPurchases } from "@/lib/listings";
import { listShipTypeOptions } from "@/lib/catalog";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";

export default async function PurchasePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const raw = await searchParams;
  const params = new URLSearchParams();
  Object.entries(raw).forEach(([key, value]) => {
    if (typeof value === "string") params.set(key, value);
  });
  const filters = parseListingFilters(params);
  const viewer = await getViewer();
  const [{ total, rows }, types] = await Promise.all([queryPurchases(filters), listShipTypeOptions(locale)]);
  const query = Object.fromEntries(params.entries());

  return (
    <div className="shell">
      <div className="toolbar">
        <h1>{dict.nav.purchase}</h1>
        <Link className="btn" href="/buy">
          {dict.publishPurchase}
        </Link>
      </div>
      <FilterBar dict={dict} action="/purchase" values={query} types={types} />
      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>{dict.cols.shipType}</th>
              <th>{dict.cols.classSociety}</th>
              <th>{dict.cols.year}</th>
              <th>{dict.cols.area}</th>
              <th>{dict.cols.buildPlace}</th>
              <th>{dict.cols.release}</th>
              <th>{dict.cols.buyer}</th>
              <th>{dict.cols.purchaseNo}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const item = presentPurchase(row, viewer, locale);
              return (
                <tr key={row.id}>
                  <td>
                    <Link href={`/purchase/${item.code}`}>{item.shipType}</Link>
                  </td>
                  <td>{item.classSociety}</td>
                  <td>{item.yearRange}</td>
                  <td>{item.navigationArea}</td>
                  <td>{item.buildPlace}</td>
                  <td>{item.publishedAt ? item.publishedAt.toISOString().slice(0, 10) : "-"}</td>
                  <td>{dict.posterRole[item.posterRole]}</td>
                  <td>{item.code}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length ? <div className="empty">{dict.empty}</div> : null}
      </div>
      <Pager page={filters.page || 1} total={total} pageSize={PAGE_SIZE} basePath="/purchase" query={query} prevLabel={dict.prev} nextLabel={dict.next} />
    </div>
  );
}
