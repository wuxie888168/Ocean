import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/site/InquiryForm";
import { prisma } from "@/lib/prisma";
import { getPublishedListing, presentListing, queryListings } from "@/lib/listings";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";

export default async function ListingDetailPage({ params }: { params: Promise<{ code: string }> }) {
  await guardPublicAccess();
  const { code } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const viewer = await getViewer();
  const row = await getPublishedListing(code.toUpperCase()) || (await getPublishedListing(code));
  if (!row) notFound();
  await prisma.vesselListing.update({ where: { id: row.id }, data: { viewCount: { increment: 1 } } });
  const item = presentListing(row, viewer, locale);
  const related = await queryListings({ type: row.shipType.slug, page: 1 }, [row.kind]);
  const services = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="shell">
      <p className="muted">
        <Link href="/">{dict.nav.home}</Link> / <Link href={row.kind === "SECOND_HAND" ? "/sale" : "/newbuilding"}>{row.kind === "SECOND_HAND" ? dict.nav.sale : dict.nav.newbuilding}</Link> / {item.code}
      </p>
      <div className="panel">
        <h1>{item.title}</h1>
        <p className="muted">
          {dict.fields.saleNo}: {item.code} · {item.viewCount} {dict.views}
        </p>
        <div className="price-mask">{item.price}</div>
        <p className="muted">{dict.maskedHint}</p>
        <div className="detail-grid">
          <div>
            <h3>{dict.specs}</h3>
            <table className="spec-table">
              <tbody>
                {[
                  [dict.fields.vesselName, item.vesselName],
                  [dict.fields.imo, item.imo],
                  [dict.fields.shipType, item.shipType],
                  [dict.fields.classSociety, item.classSociety],
                  [dict.fields.flag, item.flag],
                  [dict.fields.buildPlace, item.buildPlace],
                  [dict.fields.buildDate, item.buildDate],
                  [dict.fields.area, item.navigationArea],
                  ["LOA", item.loa ?? "-"],
                  ["Beam", item.beam ?? "-"],
                  ["Depth", item.depth ?? "-"],
                  ["Draft", item.draft ?? "-"],
                  [dict.fields.dwt, item.dwtLabel],
                  ["GT / NT", `${item.gt ?? "-"} / ${item.nt ?? "-"}`],
                ].map(([label, value]) => (
                  <tr key={String(label)}>
                    <th>{label}</th>
                    <td>{String(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>{dict.certificates}</h3>
            <p>
              {dict.classCert}: {item.hasClassCert ? dict.yes : dict.no} · {dict.gaDrawing}: {item.hasGa ? dict.yes : dict.no} · {dict.ownershipCert}:{" "}
              {item.hasOwnership ? dict.yes : dict.no}
            </p>
            <h3>{dict.remarks}</h3>
            <p>{item.remarks}</p>
            {item.photos.length ? (
              <div className="photo-row">
                {item.photos.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={url} src={url} alt={item.title} />
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <div className="panel">
              <h3>{dict.contactPublisher}</h3>
              <p>
                {item.contactName}
                <br />
                {item.contactPhone}
                <br />
                {item.contactEmail}
              </p>
              <InquiryForm dict={dict} targetName={item.title} targetCode={item.code} targetType="LISTING" />
            </div>
            <div className="panel">
              <h3>{dict.nav.services}</h3>
              {services.map((service) => (
                <p key={service.id}>
                  <Link href={`/services/${service.slug}`}>{locale === "CN" ? service.nameZh : service.nameEn}</Link>
                </p>
              ))}
            </div>
          </div>
        </div>
        <h3>{dict.related}</h3>
        <div className="card-grid">
          {related.rows
            .filter((rel) => rel.id !== row.id)
            .slice(0, 3)
            .map((rel) => {
              const card = presentListing(rel, viewer, locale);
              return (
                <Link className="ship-card" key={rel.id} href={`/listing/${card.code}`}>
                  <h3>{card.title}</h3>
                  <div className="muted">{card.dwtLabel}</div>
                </Link>
              );
            })}
        </div>
      </div>
    </div>
  );
}
