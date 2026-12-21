import Link from "next/link";
import { getLocale, t } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";
import { guardPublicAccess } from "@/lib/guard";

export default async function AboutPage() {
  await guardPublicAccess();
  const dict = t(await getLocale());
  const site = await getSiteSettings();
  return (
    <div className="panel">
      <h2>{dict.aboutTitle}</h2>
      <p>{site.about || dict.aboutBody}</p>
      <p className="muted">
        {site.address} · {site.email} · {site.phone} · WhatsApp {site.whatsapp}
      </p>
      <Link className="btn" href="/contact">
        {dict.contactUs}
      </Link>
    </div>
  );
}
