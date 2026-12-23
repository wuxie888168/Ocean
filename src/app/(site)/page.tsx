import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { getHomepageSettings, getAdSettings } from "@/lib/settings";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";
import { presentListing, presentPurchase } from "@/lib/listings";
import { listPublished } from "@/lib/content";
import { canSeePrice, maskPrice } from "@/lib/mask";

export default async function HomePage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const viewer = await getViewer();
  const [homepage, ads, sales, purchases, newbuildings, deals, news, services] = await Promise.all([
    getHomepageSettings(),
    getAdSettings(),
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
      take: 6,
    }),
    prisma.dealRecord.findMany({ orderBy: { dealDate: "desc" }, take: 8 }),
    listPublished("NEWS", locale),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const ticker = deals
    .map(
      (deal) =>
        `${deal.dwt || ""} ${deal.shipType} | ${dict.soldPrice}: ${maskPrice(deal.priceAmount, deal.priceCurrency, canSeePrice(viewer))} | ${deal.buyerCountry} | ${deal.sellerCountry}`,
    )
    .join("    ·    ");

  return (
    <>
      <section className="hero-home">
        <div className="hero-inner">
          <div className="muted" style={{ color: "#d6e8f6" }}>
            {locale === "EN" ? homepage.bannerSubtitle : dict.heroSubtitle}
          </div>
          <h1>{locale === "EN" ? homepage.bannerTitle : dict.heroTitle}</h1>
          <div className="hero-actions">
            <Link className="btn" href="/sell">
              {dict.sellShips} +
            </Link>
            <Link className="btn" href="/buy">
              {dict.buyShips} +
            </Link>
          </div>
          <form className="search-bar" action="/sale" method="get">
            <input name="q" placeholder={dict.searchPlaceholder} />
            <button type="submit">{dict.searchShips}</button>
          </form>
        </div>
      </section>
      <div className="ticker">
        <div className="ticker-inner">
          {dict.independentDeal} · {ticker} · {ticker}
        </div>
      </div>
      <div className="shell">
        {ads.homeBanner ? (
          <div className="panel">
            <a href={ads.homeBannerLink || "#"}>{ads.homeBanner}</a>
          </div>
        ) : null}
        <div className="section-title">
          <h2>{dict.latestSale}</h2>
          <Link href="/sale">{dict.viewMore}</Link>
        </div>
        <div className="card-grid">
          {sales.map((row) => {
            const item = presentListing(row, viewer, locale);
            return (
              <Link className="ship-card" key={row.id} href={`/listing/${item.code}`}>
                <span className="pill">{item.code}</span>
                <h3>{item.title}</h3>
                <div className="muted">
                  {item.shipType} · {item.dwtLabel} · {item.buildDate}
                </div>
                <b>{item.price}</b>
              </Link>
            );
          })}
        </div>
        <div className="section-title">
          <h2>{dict.latestNewbuilding}</h2>
          <Link href="/newbuilding">{dict.viewMore}</Link>
        </div>
        <div className="card-grid">
          {newbuildings.map((row) => {
            const item = presentListing(row, viewer, locale);
            return (
              <Link className="ship-card" key={row.id} href={`/listing/${item.code}`}>
                <span className="pill">{item.code}</span>
                <h3>{item.title}</h3>
                <div className="muted">{item.dwtLabel}</div>
              </Link>
            );
          })}
        </div>
        <div className="section-title">
          <h2>{dict.latestPurchase}</h2>
          <Link href="/purchase">{dict.viewMore}</Link>
        </div>
        <div className="card-grid">
          {purchases.map((row) => {
            const item = presentPurchase(row, viewer, locale);
            return (
              <Link className="purchase-card" key={row.id} href={`/purchase/${item.code}`}>
                <span className="pill">{item.shipType}</span>
                <h3>{item.title}</h3>
                <div className="muted">
                  {dict.fields.classSociety}: {item.classSociety} · {dict.fields.area}: {item.navigationArea}
                </div>
                <div className="smalltext">
                  {item.yearRange} · {item.buildPlace}
                </div>
              </Link>
            );
          })}
        </div>
        <div className="section-title">
          <h2>{dict.nav.services}</h2>
          <Link href="/services">{dict.viewMore}</Link>
        </div>
        <div className="card-grid">
          {services.map((item) => (
            <Link className="ship-card" key={item.id} href={`/services/${item.slug}`}>
              <h3>{locale === "CN" ? item.nameZh : locale === "TL" ? item.nameTl : item.nameEn}</h3>
              <p className="muted">{locale === "CN" ? item.summaryZh || item.summaryEn : item.summaryEn}</p>
            </Link>
          ))}
        </div>
        <div className="section-title">
          <h2>{dict.hotNews}</h2>
          <Link href="/news">{dict.viewMore}</Link>
        </div>
        <div className="card-grid">
          {news.slice(0, 3).map((item) => (
            <Link className="ship-card" key={item.id} href={`/news/${item.slug}`}>
              <h3>{item.displayName}</h3>
              <div className="muted">{item.displaySubtitle}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
