import { ChannelBanner } from "@/components/site/ChannelBanner";
import { FilterBar } from "@/components/site/FilterBar";
import { Pager } from "@/components/site/Pager";
import { ClickableRow } from "@/components/site/ClickableRow";
import { ShipTypeNav } from "@/components/site/ShipTypeNav";
import { PAGE_SIZE } from "@/lib/constants";
import { parseListingFilters } from "@/lib/filters";
import { queryListings, presentListing } from "@/lib/listings";
import { listParentShipTypes } from "@/lib/catalog";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";

export default async function SalePage({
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
  const [{ total, rows }, groups] = await Promise.all([
    queryListings(filters, ["SECOND_HAND"]),
    listParentShipTypes(locale),
  ]);
  const query = Object.fromEntries(params.entries());

  return (
    <>
      <ChannelBanner
        dict={dict}
        title={dict.nav.sale}
        subtitle={`${total}+ ${dict.shipsForSale}`}
        actionHref="/sell"
        actionLabel={dict.sellShips}
      />
      <div className="w1300">
        <div className="channel-panel">
          <h2>{dict.nav.sale}</h2>
          <ShipTypeNav
            basePath="/sale"
            groups={groups}
            activeType={filters.type}
            extraQuery={{ q: filters.q }}
            label={`${dict.cols.shipType}:`}
          />
          <div className="found-count">
            {total} {dict.foundShips}
          </div>
          <FilterBar dict={dict} action="/sale" values={query} />
          <div className="tablewrap ship-table">
            <table>
              <thead>
                <tr>
                  <th>{dict.cols.status}</th>
                  <th>{dict.cols.shipType}</th>
                  <th>{dict.cols.classSociety}</th>
                  <th>{dict.cols.flag}</th>
                  <th>{dict.cols.buildPlace}</th>
                  <th>{dict.cols.buildDate}</th>
                  <th>{dict.cols.dimensions}</th>
                  <th>{dict.cols.dwt}</th>
                  <th>{dict.cols.price}</th>
                  <th>{dict.cols.poster}</th>
                  <th>{dict.cols.saleNo}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const item = presentListing(row, viewer, locale);
                  return (
                    <ClickableRow key={row.id} href={`/listing/${item.code}`}>
                      <td>{dict.listingStatus[item.status as keyof typeof dict.listingStatus] || item.status}</td>
                      <td>{item.shipType}</td>
                      <td>{item.classSociety}</td>
                      <td>{item.flag}</td>
                      <td>{item.buildPlace}</td>
                      <td>{item.buildDate}</td>
                      <td>{item.dimensions}</td>
                      <td>{item.dwtLabel}</td>
                      <td>{item.price}</td>
                      <td>{dict.posterRole[item.posterRole]}</td>
                      <td>{item.code}</td>
                    </ClickableRow>
                  );
                })}
              </tbody>
            </table>
            {!rows.length ? <div className="empty">{dict.empty}</div> : null}
          </div>
          <Pager
            page={filters.page || 1}
            total={total}
            pageSize={PAGE_SIZE}
            basePath="/sale"
            query={query}
            prevLabel={dict.prev}
            nextLabel={dict.next}
          />
        </div>
      </div>
    </>
  );
}
