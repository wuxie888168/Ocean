import { ChannelBanner } from "@/components/site/ChannelBanner";
import { FilterBar } from "@/components/site/FilterBar";
import { Pager } from "@/components/site/Pager";
import { ClickableRow } from "@/components/site/ClickableRow";
import { ShipTypeNav } from "@/components/site/ShipTypeNav";
import { PAGE_SIZE } from "@/lib/constants";
import { parseListingFilters } from "@/lib/filters";
import { presentPurchase, queryPurchases } from "@/lib/listings";
import { listParentShipTypes } from "@/lib/catalog";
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
  const [{ total, rows }, groups] = await Promise.all([queryPurchases(filters), listParentShipTypes(locale)]);
  const query = Object.fromEntries(params.entries());

  return (
    <>
      <ChannelBanner
        dict={dict}
        title={dict.nav.purchase}
        subtitle={`${total} ${dict.foundShips}`}
        actionHref="/buy"
        actionLabel={dict.buyShips}
      />
      <div className="w1300">
        <div className="channel-panel">
          <h2>{dict.nav.purchase}</h2>
          <ShipTypeNav
            basePath="/purchase"
            groups={groups}
            activeType={filters.type}
            extraQuery={{ q: filters.q }}
            label={`${dict.cols.shipType}:`}
          />
          <FilterBar dict={dict} action="/purchase" values={query} />
          <div className="tablewrap ship-table">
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
                    <ClickableRow key={row.id} href={`/purchase/${item.code}`}>
                      <td>{item.shipType}</td>
                      <td>{item.classSociety}</td>
                      <td>{item.yearRange}</td>
                      <td>{item.navigationArea}</td>
                      <td>{item.buildPlace}</td>
                      <td>{item.publishedAt ? item.publishedAt.toISOString().slice(0, 10) : "-"}</td>
                      <td>{dict.posterRole[item.posterRole]}</td>
                      <td>{item.code}</td>
                    </ClickableRow>
                  );
                })}
              </tbody>
            </table>
            {!rows.length ? <div className="empty">{dict.empty}</div> : null}
          </div>
          <Pager page={filters.page || 1} total={total} pageSize={PAGE_SIZE} basePath="/purchase" query={query} prevLabel={dict.prev} nextLabel={dict.next} />
        </div>
      </div>
    </>
  );
}
