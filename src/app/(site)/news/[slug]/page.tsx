import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBySlug, listPublished } from "@/lib/content";
import { newsCover } from "@/lib/media";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await guardPublicAccess();
  const { slug } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const item = await getPublishedBySlug(slug, locale);
  if (!item || item.type !== "NEWS") notFound();
  const related = (await listPublished("NEWS", locale)).filter((row) => row.slug !== slug).slice(0, 5);
  const spec = item.displaySpec.trim();
  const paragraphs = [item.displayDescription, spec && !/^(作者|Author|分类|Category)/i.test(spec) ? spec : ""].filter(Boolean);

  return (
    <div className="w1300" style={{ paddingTop: 18, paddingBottom: 40 }}>
      <p className="crumb">
        <Link href="/">{dict.nav.home}</Link> / <Link href="/news">{dict.nav.news}</Link> / {item.displayName}
      </p>
      <div className="news-layout">
        <article className="panel article-body">
          <div className="article-meta">
            {item.displaySubtitle} · {dict.publishedOn} {item.createdAt.toISOString().slice(0, 10)}
          </div>
          <h1>{item.displayName}</h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="article-cover" src={newsCover(item.coverUrl, 0)} alt={item.displayName} />
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>
            <Link href="/news">{dict.back}</Link>
          </p>
        </article>
        <aside className="news-side">
          <div className="panel">
            <h3>{dict.relatedNews}</h3>
            <ol className="rank-list">
              {related.map((row, index) => (
                <li key={row.id}>
                  <Link href={`/news/${row.slug}`}>
                    <b>{index + 1}</b>
                    <span>{row.displayName}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
