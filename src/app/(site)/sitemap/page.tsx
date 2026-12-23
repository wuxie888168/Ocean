import Link from "next/link";
import { getLocale, t } from "@/lib/i18n";

export default async function SitemapPage() {
  const dict = t(await getLocale());
  const links = [
    ["/", dict.nav.home],
    ["/sale", dict.nav.sale],
    ["/purchase", dict.nav.purchase],
    ["/newbuilding", dict.nav.newbuilding],
    ["/record", dict.nav.record],
    ["/auction", dict.nav.auction],
    ["/services", dict.nav.services],
    ["/news", dict.nav.news],
    ["/conference", dict.nav.conference],
    ["/help", dict.helpCenter],
    ["/about", dict.nav.about],
  ] as const;
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.sitemap}</h1>
        {links.map(([href, label]) => (
          <p key={href}>
            <Link href={href}>{label}</Link>
          </p>
        ))}
      </div>
    </div>
  );
}
