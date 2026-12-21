import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentCard } from "@/components/site/ContentCard";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getPublishedBySlug, listPublished } from "@/lib/content";
import { CONTENT_PATH } from "@/lib/constants";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getI18nSettings } from "@/lib/settings";

export async function ContentDetailPage({ slug }: { slug: string }) {
  const locale = await getLocale();
  const dict = t(locale);
  const item = await getPublishedBySlug(slug, locale);
  if (!item) notFound();
  await guardPublicAccess(item.type);
  const related = (await listPublished(item.type, locale)).filter((row) => row.id !== item.id).slice(0, 3);
  const i18n = await getI18nSettings();

  return (
    <>
      <Link className="btn secondary" href={`/${CONTENT_PATH[item.type]}`}>
        {dict.back}
      </Link>
      <div className="panel">
        {item.missingTranslation && i18n.fallbackNotice ? <div className="notice">{dict.missingTranslation}</div> : null}
        <h1>{item.displayName}</h1>
        <div className="muted">{item.displaySubtitle}</div>
        <div className="detailimg">
          {item.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.coverUrl} alt={item.displayName} />
          ) : (
            <>
              ⚓
              <br />
              {item.imageNote}
            </>
          )}
        </div>
        <h3>{dict.detailIntro}</h3>
        <p>{item.displayDescription}</p>
        <h3>{dict.specs}</h3>
        <div className="spec">{item.displaySpec}</div>
        <h3>{dict.inquiry}</h3>
        <p>
          {item.displayPrice} <span className="pill">{dict.status[item.status]}</span>
        </p>
        <div className="panel" style={{ marginTop: 16 }}>
          <InquiryForm dict={dict} targetName={item.displayName} targetCode={item.code} />
        </div>
        <h3 style={{ marginTop: 25 }}>{dict.related}</h3>
        <div className="grid">
          {related.length ? related.map((row) => <ContentCard key={row.id} item={row} dict={dict} />) : <div className="muted">{dict.noRelated}</div>}
        </div>
      </div>
    </>
  );
}
