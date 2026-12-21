import { ContentCard } from "@/components/site/ContentCard";
import type { ContentType } from "@prisma/client";
import { listPublished } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export async function ContentListPage({ type, title }: { type: ContentType; title: string }) {
  await guardPublicAccess(type);
  const locale = await getLocale();
  const dict = t(locale);
  const items = await listPublished(type, locale);
  return (
    <div className="panel">
      <h2>{title}</h2>
      {items.length ? (
        <div className="grid">
          {items.map((item) => (
            <ContentCard key={item.id} item={item} dict={dict} />
          ))}
        </div>
      ) : (
        <div className="empty">{dict.empty}</div>
      )}
    </div>
  );
}
