import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { newsCover } from "@/lib/media";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";
import { presentListing, presentPurchase } from "@/lib/listings";
import { listPublished } from "@/lib/content";
import { canSeePrice, maskPrice } from "@/lib/mask";
import { HomeHero } from "@/components/site/HomeHero";
import { ShipCover } from "@/components/site/ShipCover";

export default async function HomePage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const viewer = await getViewer();
  const [sales, purchases, newbuildings, deals, news, services, saleCount] = await Promise.all([
    prisma.vesselListing.findMany({
      where: { kind: "SECOND_HAND", status: "PUBLISHED" },
      include: { shipType: true },
      orderBy: { publishedAt: "desc" },
      take: 8,
    }),
    prisma.purchaseRequest.findMany({
      where: { status: "PUBLISHED" },
      include: { shipType: true },
      orderBy: { publishedAt: "desc" },
      take: 6,
    }),
    prisma.vesselListing.findMany({
      where: { kind: { in: ["NEWBUILDING", "PROPOSED"] }, status: "PUBLISHED" },
      include: { shipType: true },
      orderBy: { publishedAt: "desc" },
      take: 8,
    }),
    prisma.dealRecord.findMany({ orderBy: { dealDate: "desc" }, take: 8 }),
    listPublished("NEWS", locale),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.vesselListing.count({ where: { kind: "SECOND_HAND", status: "PUBLISHED" } }),
  ]);

  return (
    <>
      <HomeHero
        dict={dict}
        saleCount={saleCount}
        news={news.map((item) => ({ slug: item.slug, title: item.displayName }))}
        deals={deals.map((deal) => ({
          title: `${deal.dwt || ""} ${deal.shipType}`.trim(),
          desc: `${dict.soldPrice}: ${maskPrice(deal.priceAmount, deal.priceCurrency, canSeePrice(viewer))} | ${deal.buyerCountry} | ${deal.sellerCountry}`,
        }))}
      />
      <section className="home-section">
        <div className="w1300">
          <div className="section-title">
            <h2>{dict.latestSale}</h2>
            <Link href="/sale">{dict.viewMore}</Link>
          </div>
          <div className="card-grid">
            {sales.map((row) => {
              const item = presentListing(row, viewer, locale);
              return (
                <Link className="ship-card" key={row.id} href={`/listing/${item.code}`}>
                  <ShipCover typeSlug={item.shipTypeSlug} coverUrl={item.coverUrl} kind={item.kind} alt={item.title} />
                  <div className="text">
                    <h3>
                      {item.code} {item.title}
                    </h3>
                    <div className="meta">
                      <span>{dict.posterRole[item.posterRole]}</span>
                      <span>{item.viewCount}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="home-section alt">
        <div className="w1300">
          <div className="section-title">
            <h2>{dict.latestPurchase}</h2>
            <Link href="/purchase">{dict.viewMore}</Link>
          </div>
          {purchases.map((row) => {
            const item = presentPurchase(row, viewer, locale);
            return (
              <Link className="purchase-row" key={row.id} href={`/purchase/${item.code}`}>
                <div className="tag">{item.shipType}</div>
                <div>
                  <h3>{item.title}</h3>
                  <div className="muted">
                    {dict.fields.buildDate}: {item.yearRange} · {dict.fields.area}: {item.navigationArea} · {dict.fields.classSociety}:{" "}
                    {item.classSociety} · {dict.fields.buildPlace}: {item.buildPlace}
                  </div>
                </div>
                <span className="btn secondary">{dict.viewDetail}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="home-section">
        <div className="w1300">
          <div className="section-title">
            <h2>{dict.latestNewbuilding}</h2>
            <Link href="/newbuilding">{dict.viewMore}</Link>
          </div>
          <div className="card-grid">
            {newbuildings.map((row) => {
              const item = presentListing(row, viewer, locale);
              return (
                <Link className="ship-card" key={row.id} href={`/listing/${item.code}`}>
                  <ShipCover typeSlug={item.shipTypeSlug} coverUrl={item.coverUrl} kind={item.kind} alt={item.title} />
                  <div className="text">
                    <h3>
                      {item.code} {item.title}
                    </h3>
                    <div className="meta">
                      <span>{item.dwtLabel}</span>
                      <span>{item.viewCount}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="home-section alt">
        <div className="w1300">
          <div className="section-title">
            <h2>{dict.nav.services}</h2>
            <Link href="/services">{dict.viewMore}</Link>
          </div>
          <div className="service-grid">
            {services.map((item) => (
              <Link key={item.id} href={`/services/${item.slug}`}>
                <h3>{locale === "CN" ? item.nameZh : locale === "TL" ? item.nameTl : item.nameEn}</h3>
                <p className="muted">{locale === "CN" ? item.summaryZh || item.summaryEn : item.summaryEn}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="home-section">
        <div className="w1300">
          <div className="section-title">
            <h2>{dict.hotNews}</h2>
            <Link href="/news">{dict.viewMore}</Link>
          </div>
          <div className="card-grid">
            {news.slice(0, 4).map((item) => (
              <Link className="ship-card" key={item.id} href={`/news/${item.slug}`}>
                <div className="ship-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={newsCover(item.coverUrl, news.indexOf(item))} alt={item.displayName} />
                </div>
                <div className="text">
                  <h3>{item.displayName}</h3>
                  <div className="muted">{item.displaySubtitle}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
