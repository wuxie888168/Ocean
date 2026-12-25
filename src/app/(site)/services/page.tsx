import Link from "next/link";
import { ChannelBanner } from "@/components/site/ChannelBanner";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

function serviceName(
  item: { nameEn: string; nameZh: string; nameTl: string },
  locale: string,
) {
  if (locale === "CN") return item.nameZh;
  if (locale === "TL") return item.nameTl;
  return item.nameEn;
}

function serviceSummary(
  item: { summaryEn: string; summaryZh: string; summaryTl: string },
  locale: string,
) {
  if (locale === "CN") return item.summaryZh || item.summaryEn;
  if (locale === "TL") return item.summaryTl || item.summaryEn;
  return item.summaryEn;
}

export default async function ServicesPage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const rows = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <ChannelBanner
        dict={dict}
        title={dict.nav.services}
        subtitle={dict.serviceLead}
        promo={dict.servicePromo}
        actionHref="/services/apply"
        actionLabel={dict.becomeProvider}
      />
      <div className="w1300">
        <div className="channel-panel">
          <p className="crumb">
            <Link href="/">{dict.nav.home}</Link> / {dict.nav.services}
          </p>
          <h2>{dict.nav.services}</h2>
          <div className="service-tabs">
            {rows.map((item) => (
              <Link key={item.id} href={`/services/${item.slug}`}>
                {serviceName(item, locale)}
              </Link>
            ))}
          </div>
          <div className="service-cards">
            {rows.map((item, index) => (
              <Link className="service-card" key={item.id} href={`/services/${item.slug}`}>
                <div className="ico">{String(index + 1).padStart(2, "0")}</div>
                <h3>{serviceName(item, locale)}</h3>
                <p>{serviceSummary(item, locale)}</p>
              </Link>
            ))}
          </div>
          <div className="service-join">
            <div>
              <h3>{dict.becomeProvider}</h3>
              <p>{dict.applyProviderLead}</p>
            </div>
            <Link className="btn orange" href="/services/apply">
              {dict.becomeProvider}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
