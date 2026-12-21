import { ContentListPage } from "@/components/site/ContentListPage";
import { getLocale, t } from "@/lib/i18n";

export default async function ServicesPage() {
  const dict = t(await getLocale());
  return <ContentListPage type="SERVICE" title={dict.nav.services} />;
}
