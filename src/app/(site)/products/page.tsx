import { ContentListPage } from "@/components/site/ContentListPage";
import { getLocale, t } from "@/lib/i18n";

export default async function ProductsPage() {
  const dict = t(await getLocale());
  return <ContentListPage type="PRODUCT" title={dict.nav.products} />;
}
