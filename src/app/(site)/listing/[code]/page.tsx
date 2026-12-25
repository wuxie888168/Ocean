import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/site/InquiryForm";
import { ShipCover } from "@/components/site/ShipCover";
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
  const row = (await getPublishedListing(code.toUpperCase())) || (await getPublishedListing(code));
  if (!row) notFound();
  await prisma.vesselListing.update({ where: { id: row.id }, data: { viewCount: { increment: 1 } } });
  const item = presentListing(row, viewer, locale);
  const related = await queryListings({ type: row.shipType.slug, page: 1 }, [row.kind]);
  const services = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="w1300" style={{ paddingTop: 18, paddingBottom: 40 }}>
      <p className="crumb">
        <Link href="/">{dict.nav.home}</Link> /{" "}
        <Link href={row.kind === "SECOND_HAND" ? "/sale" : "/newbuilding"}>
          {row.kind === "SECOND_HAND" ? dict.nav.sale : dict.nav.newbuilding}
        </Link>{" "}
        / {item.shipType} / {item.code}
      </p>
      <div className="detail-wrap">
        <div className="panel">
          <ShipCover typeSlug={item.shipTypeSlug} coverUrl={item.coverUrl} kind={item.kind} alt={item.title} tall />
          {item.photos.length ? (
            <div className="photo-row" style={{ margin: "12px 0 16px" }}>
              {item.photos.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url} src={url} alt={item.title} />
              ))}
            </div>
          ) : null}
          {item.enginePhotos.length ? (
            <>
              <h3>{dict.enginePhotos}</h3>
              <div className="photo-row" style={{ margin: "12px 0 16px" }}>
                {item.enginePhotos.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={url} src={url} alt={dict.enginePhotos} />
                ))}
              </div>
            </>
          ) : null}
          <h1 className="detail-title">{item.title}</h1>
          <p className="muted">
            {dict.fields.saleNo}: {item.code} · {item.viewCount} {dict.views}
          </p>
          <p>
            {dict.fields.price}: <span className="price-mask">{item.price}</span>
          </p>
          <p className="muted">{dict.maskedHint}</p>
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
                [dict.portOfRegistry, item.portOfRegistry || "-"],
                ["LOA", item.loa ?? "-"],
                ["Beam", item.beam ?? "-"],
                ["Depth", item.depth ?? "-"],
                ["Draft", item.draft ?? "-"],
                [dict.fields.dwt, item.dwtLabel],
                ["GT / NT", `${item.gt ?? "-"} / ${item.nt ?? "-"}`],
                [dict.underway, item.operatingStatus === "YES" ? dict.answerYes : item.operatingStatus === "NO" ? dict.answerNo : "-"],
                [dict.maintenance, item.maintenance || "-"],
                [dict.lastSurvey, item.surveyNote || "-"],
                [dict.extraField.mainEngineBrand, String((item.extraSpecs as { mainEngineBrand?: string } | null)?.mainEngineBrand || "-")],
                [dict.extraField.mainEnginePower, String((item.extraSpecs as { mainEnginePower?: string } | null)?.mainEnginePower || "-")],
                [dict.extraField.speed, String((item.extraSpecs as { speed?: string } | null)?.speed || "-")],
              ].map(([label, value]) => (
                <tr key={String(label)}>
                  <th>{label}</th>
                  <td>{String(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {Object.keys(item.videos).length ? (
            <>
              <h3>{dict.shipVideos}</h3>
              <div className="photo-row" style={{ margin: "12px 0 16px" }}>
                {Object.values(item.videos).map((url) => (
                  <video key={url} src={url} controls style={{ height: 140, borderRadius: 6 }} />
                ))}
              </div>
            </>
          ) : null}
          <h3>{dict.certificates}</h3>
          <p>
            {dict.surveyCert}: {item.hasClassCert ? dict.yes : dict.no} · {dict.gaDrawing}: {item.hasGa ? dict.yes : dict.no} ·{" "}
            {dict.ownershipCert}: {item.hasOwnership ? dict.yes : dict.no} · {dict.nationalityCert}: {item.hasNationality ? dict.yes : dict.no} ·{" "}
            {dict.equipmentList}: {item.hasEquipmentList ? dict.yes : dict.no}
          </p>
          {Object.keys(item.certFiles).length ? (
            <p>
              {Object.entries(item.certFiles).map(([key, url]) => (
                <a key={key} href={url} target="_blank" rel="noreferrer" style={{ marginRight: 12 }}>
                  {key}
                </a>
              ))}
            </p>
          ) : null}
          <h3>{dict.remarks}</h3>
          <p>{item.remarks}</p>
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
          .slice(0, 4)
          .map((rel) => {
            const card = presentListing(rel, viewer, locale);
            return (
              <Link className="ship-card" key={rel.id} href={`/listing/${card.code}`}>
                <ShipCover typeSlug={card.shipTypeSlug} coverUrl={card.coverUrl} kind={card.kind} alt={card.title} />
                <div className="text">
                  <h3>{card.title}</h3>
                  <div className="muted">{card.dwtLabel}</div>
                </div>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
