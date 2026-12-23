import { getPublishedBySlug } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function HelpPage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const page = await getPublishedBySlug("help", locale);
  return (
    <div className="shell">
      <div className="panel">
        <h1>{page?.displayName || dict.helpCenter}</h1>
        <p>{page?.displayDescription}</p>
      </div>
    </div>
  );
}
