export const dynamic = "force-dynamic";

import { SiteHeader } from "@/components/site/SiteHeader";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dict = t(locale);
  const [member, site] = await Promise.all([getMemberSession(), getSiteSettings()]);
  return (
    <>
      <SiteHeader locale={locale} dict={dict} memberName={member?.name} />
      <div className="shell">
        <main className="main">{children}</main>
        <div className="footer">
          {dict.footer} · {site.address} · {site.email}
        </div>
      </div>
    </>
  );
}
