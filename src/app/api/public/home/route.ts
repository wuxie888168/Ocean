import { getLocale } from "@/lib/i18n";
import { listPublished } from "@/lib/content";
import { cached, getHomepageSettings, getSiteSettings } from "@/lib/settings";
import { ok } from "@/lib/http";

export async function GET() {
  const locale = await getLocale();
  const data = await cached(`cache:home:${locale}`, 60, async () => {
    const [site, homepage, ships, services, products, projects, news] = await Promise.all([
      getSiteSettings(),
      getHomepageSettings(),
      listPublished("SHIP", locale),
      listPublished("SERVICE", locale),
      listPublished("PRODUCT", locale),
      listPublished("CASE", locale),
      listPublished("NEWS", locale),
    ]);
    return { site, homepage, ships, services, products, projects, news };
  });
  return ok(data);
}
