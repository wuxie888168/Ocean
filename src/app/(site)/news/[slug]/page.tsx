import { notFound } from "next/navigation";
import { getPublishedBySlug } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await guardPublicAccess();
  const { slug } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const item = await getPublishedBySlug(slug, locale);
  if (!item || item.type !== "NEWS") notFound();
  return (
    <div className="shell">
      <div className="panel">
        <h1>{item.displayName}</h1>
        <p className="muted">{item.displaySubtitle}</p>
        <p>{item.displayDescription}</p>
        <p className="muted">{dict.nav.news}</p>
      </div>
    </div>
  );
}
