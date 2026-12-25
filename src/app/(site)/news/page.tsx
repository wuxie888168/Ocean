import Link from "next/link";
import { ChannelBanner } from "@/components/site/ChannelBanner";
import { listPublished } from "@/lib/content";
import { newsCover } from "@/lib/media";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

function newsCategory(subtitle: string) {
  const text = subtitle.toLowerCase();
  if (text.includes("新造") || text.includes("newbuilding")) return "newbuilding";
  if (text.includes("市场") || text.includes("market") || text.includes("成交")) return "market";
  return "all";
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const raw = await searchParams;
  const cat = typeof raw.cat === "string" ? raw.cat : "all";
  const items = await listPublished("NEWS", locale);
  const filtered = items.filter((item) => cat === "all" || newsCategory(item.displaySubtitle) === cat);
  const [feature, ...rest] = filtered;
  const tabs = [
    ["all", dict.newsAll],
    ["market", dict.newsMarket],
    ["newbuilding", dict.newsNewbuilding],
  ] as const;

  return (
    <>
      <ChannelBanner
        dict={dict}
        title={dict.nav.news}
        subtitle={dict.newsLead}
        promo={dict.newsPromo}
        actionHref="/sale"
        actionLabel={dict.nav.sale}
      />
      <div className="w1300">
        <div className="channel-panel">
          <p className="crumb">
            <Link href="/">{dict.nav.home}</Link> / {dict.nav.news}
          </p>
          <h2>{dict.nav.news}</h2>
          <div className="service-tabs">
            {tabs.map(([key, label]) => (
              <Link key={key} href={key === "all" ? "/news" : `/news?cat=${key}`} className={cat === key ? "on" : ""}>
                {label}
              </Link>
            ))}
          </div>
          <div className="news-layout">
            <div>
              {feature ? (
                <Link className="news-feature" href={`/news/${feature.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={newsCover(feature.coverUrl, 0)} alt={feature.displayName} />
                  <div className="text">
                    <div className="article-meta">{feature.displaySubtitle}</div>
                    <h2>{feature.displayName}</h2>
                    <p>{feature.displayDescription}</p>
                    <span className="btn">{dict.viewDetail}</span>
                  </div>
                </Link>
              ) : (
                <div className="empty">{dict.empty}</div>
              )}
              <div className="news-list">
                {rest.map((item, index) => (
                  <Link className="news-item" key={item.id} href={`/news/${item.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={newsCover(item.coverUrl, index + 1)} alt={item.displayName} />
                    <div className="text">
                      <h3>{item.displayName}</h3>
                      <div className="article-meta">{item.displaySubtitle}</div>
                      <p className="muted">{item.displayDescription}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <aside className="news-side">
              <div className="panel">
                <h3>{dict.hotRank}</h3>
                <ol className="rank-list">
                  {items.slice(0, 8).map((item, index) => (
                    <li key={item.id}>
                      <Link href={`/news/${item.slug}`}>
                        <b>{index + 1}</b>
                        <span>{item.displayName}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="panel">
                <h3>{dict.nav.services}</h3>
                <p className="muted">{dict.serviceLead}</p>
                <Link className="btn" href="/services">
                  {dict.viewMore}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
