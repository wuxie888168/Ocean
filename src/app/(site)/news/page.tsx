import { ContentListPage } from "@/components/site/ContentListPage";
import { getLocale, t } from "@/lib/i18n";

export default async function NewsPage() {
  const dict = t(await getLocale());
  return <ContentListPage type="NEWS" title={dict.nav.news} />;
}
