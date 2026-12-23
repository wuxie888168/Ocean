export const dynamic = "force-dynamic";

import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { QuickBar } from "@/components/site/QuickBar";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = t(locale);
  const [member, site] = await Promise.all([getMemberSession(), getSiteSettings()]);
  return (
    <>
      <SiteHeader locale={locale} dict={dict} memberName={member?.name} phone={site.phone} email={site.email} />
      <main>{children}</main>
      <SiteFooter dict={dict} address={site.address} email={site.email} phone={site.phone} />
      <QuickBar dict={dict} />
    </>
  );
}
