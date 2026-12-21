import { ContentListPage } from "@/components/site/ContentListPage";
import { getLocale, t } from "@/lib/i18n";

export default async function ProjectsPage() {
  const dict = t(await getLocale());
  return <ContentListPage type="CASE" title={dict.nav.projects} />;
}
