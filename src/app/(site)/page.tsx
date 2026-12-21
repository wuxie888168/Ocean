import Link from "next/link";
import { ContentCard } from "@/components/site/ContentCard";
import { listPublished } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { getHomepageSettings, getSiteSettings } from "@/lib/settings";
import { guardPublicAccess } from "@/lib/guard";

export default async function HomePage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const [site, homepage, ships, services, products, projects, news] = await Promise.all([
    getSiteSettings(),
    getHomepageSettings(),
    listPublished("SHIP", locale),
    listPublished("SERVICE", locale),
    listPublished("PRODUCT", locale),
    listPublished("CASE", locale),
    listPublished("NEWS", locale),
  ]);

  const featuredShip = ships.find((item) => item.code === homepage.featuredShip) || ships[0];
  const featuredService = services.find((item) => item.code === homepage.featuredService) || services[0];
  const featuredProduct = products.find((item) => item.code === homepage.featuredProduct) || products[0];

  return (
    <>
      <section className="hero">
        <span className="eyebrow">{site.subtitle.toUpperCase()}</span>
        <h2>{homepage.bannerTitle}</h2>
        <p>{homepage.bannerSubtitle}</p>
        <Link className="btn" href={homepage.buttonLink || "/ships"}>
          {homepage.buttonText} →
        </Link>
        <small>Banner · PC 1920×700 · Mobile 750×1000</small>
      </section>
      <div className="panel">
        <h2>{dict.coreServices}</h2>
        <div className="grid">
          <Link className="tile" href="/ships">
            <div className="ico">⚓</div>
            <h3>{dict.nav.ships}</h3>
            <span className="muted">{dict.explore}</span>
          </Link>
          <Link className="tile" href="/services">
            <div className="ico">⚒</div>
            <h3>{dict.nav.services}</h3>
            <span className="muted">{dict.explore}</span>
          </Link>
          <Link className="tile" href="/products">
            <div className="ico">▣</div>
            <h3>{dict.nav.products}</h3>
            <span className="muted">{dict.explore}</span>
          </Link>
        </div>
      </div>
      {[
        [dict.nav.ships, featuredShip ? [featuredShip, ...ships.filter((s) => s.id !== featuredShip.id)] : ships],
        [dict.nav.services, featuredService ? [featuredService, ...services.filter((s) => s.id !== featuredService.id)] : services],
        [dict.nav.products, featuredProduct ? [featuredProduct, ...products.filter((s) => s.id !== featuredProduct.id)] : products],
        [dict.nav.projects, projects],
        [dict.nav.news, news],
      ].map(([title, items]) => (
        <div className="panel" key={String(title)}>
          <h2>{title as string}</h2>
          <div className="grid">
            {(items as typeof ships).slice(0, 3).map((item) => (
              <ContentCard key={item.id} item={item} dict={dict} />
            ))}
          </div>
        </div>
      ))}
      <div className="panel">
        <h2>{dict.aboutTitle}</h2>
        <p>{site.about || dict.aboutBody}</p>
        <Link className="btn" href="/contact">
          {dict.contactUs}
        </Link>
      </div>
    </>
  );
}
