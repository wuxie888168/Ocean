import Link from "next/link";
import { redirect } from "next/navigation";
import { ChannelBanner } from "@/components/site/ChannelBanner";
import { ProviderApplyForm } from "@/components/site/ProviderApplyForm";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function ProviderApplyPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login?next=/services/apply");
  const locale = await getLocale();
  const dict = t(locale);
  const categories = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <ChannelBanner
        dict={dict}
        title={dict.becomeProvider}
        subtitle={dict.applyProviderLead}
        promo={dict.servicePromo}
        actionHref="/services"
        actionLabel={dict.nav.services}
      />
      <div className="w1300">
        <div className="channel-panel">
          <p className="crumb">
            <Link href="/">{dict.nav.home}</Link> / <Link href="/services">{dict.nav.services}</Link> / {dict.becomeProvider}
          </p>
          <h2>{dict.becomeProvider}</h2>
          <ProviderApplyForm
            dict={dict}
            categories={categories.map((item) => ({
              slug: item.slug,
              name: locale === "CN" ? item.nameZh : locale === "TL" ? item.nameTl : item.nameEn,
            }))}
          />
        </div>
      </div>
    </>
  );
}
