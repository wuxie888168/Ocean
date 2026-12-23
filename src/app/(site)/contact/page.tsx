import { InquiryForm } from "@/components/site/InquiryForm";
import { getLocale, t } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";
import { guardPublicAccess } from "@/lib/guard";

export default async function ContactPage() {
  await guardPublicAccess();
  const dict = t(await getLocale());
  const site = await getSiteSettings();
  return (
    <div className="shell">
      <div className="panel narrow wide">
        <h1>{dict.nav.contact}</h1>
        <p className="muted">
          {site.address} · {site.email} · {site.phone}
        </p>
        <InquiryForm dict={dict} />
      </div>
    </div>
  );
}
