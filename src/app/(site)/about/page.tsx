import { getPublishedBySlug } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";
import { guardPublicAccess } from "@/lib/guard";

export default async function AboutPage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const [site, page] = await Promise.all([getSiteSettings(), getPublishedBySlug("about", locale)]);
  return (
    <div className="shell">
      <div className="panel">
        <h1>{page?.displayName || dict.nav.about}</h1>
        <p>{page?.displayDescription || site.about}</p>
        <p className="muted">
          {site.address} · {site.email} · {site.phone}
        </p>
      </div>
    </div>
  );
}
