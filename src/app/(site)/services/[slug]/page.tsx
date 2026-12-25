import Link from "next/link";
import { notFound } from "next/navigation";
import { ChannelBanner } from "@/components/site/ChannelBanner";
import { ServiceApplyForm } from "@/components/site/ServiceApplyForm";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

function localized(
  locale: string,
  zh: string,
  en: string,
  tl?: string,
) {
  if (locale === "CN") return zh || en;
  if (locale === "TL") return tl || en;
  return en;
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await guardPublicAccess();
  const { slug } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const [category, categories] = await Promise.all([
    prisma.serviceCategory.findUnique({
      where: { slug },
      include: { providers: { where: { status: "APPROVED" } } },
    }),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!category) notFound();
  const name = localized(locale, category.nameZh, category.nameEn, category.nameTl);
  const summary = localized(locale, category.summaryZh, category.summaryEn, category.summaryTl);
  const steps = localized(locale, category.processZh, category.processEn, category.processTl)
    .split("\n")
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);

  return (
    <>
      <ChannelBanner
        dict={dict}
        title={name}
        subtitle={summary}
        promo={dict.servicePromo}
        actionHref="#apply-service"
        actionLabel={dict.applyService}
      />
      <div className="w1300">
        <div className="channel-panel">
          <p className="crumb">
            <Link href="/">{dict.nav.home}</Link> / <Link href="/services">{dict.nav.services}</Link> / {name}
          </p>
          <div className="service-tabs">
            {categories.map((item) => (
              <Link key={item.id} href={`/services/${item.slug}`} className={item.slug === slug ? "on" : ""}>
                {localized(locale, item.nameZh, item.nameEn, item.nameTl)}
              </Link>
            ))}
          </div>
          <h2>{dict.serviceProcess}</h2>
          <div className="process-steps">
            {steps.map((step, index) => (
              <div key={step}>
                <b>{index + 1}</b>
                {step}
              </div>
            ))}
          </div>
          <div className="service-hero-grid">
            <div>
              <h2>{dict.serviceProviders}</h2>
              {category.providers.length ? (
                category.providers.map((provider) => (
                  <div className="provider-card" key={provider.id}>
                    <h3>{provider.name}</h3>
                    <p>{provider.intro}</p>
                    <p className="muted">
                      {provider.contactName} · {provider.phone} · {provider.email}
                    </p>
                  </div>
                ))
              ) : (
                <div className="empty">{dict.empty}</div>
              )}
            </div>
            <div className="panel" id="apply-service">
              <h3>{dict.applyService}</h3>
              <ServiceApplyForm dict={dict} categoryId={category.id} providerId={category.providers[0]?.id} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
