import Link from "next/link";
import { listPublished } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function NewsPage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const items = await listPublished("NEWS", locale);
  return (
    <div className="shell">
      <h1>{dict.nav.news}</h1>
      <div className="card-grid">
        {items.map((item) => (
          <Link className="ship-card" key={item.id} href={`/news/${item.slug}`}>
            <h3>{item.displayName}</h3>
            <div className="muted">{item.displaySubtitle}</div>
            <p>{item.displayDescription}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
