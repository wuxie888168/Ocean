import { ContentListPage } from "@/components/site/ContentListPage";
import { getLocale, t } from "@/lib/i18n";

export default async function ShipsPage() {
  const dict = t(await getLocale());
  return <ContentListPage type="SHIP" title={dict.nav.ships} />;
}
