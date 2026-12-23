import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { ServiceApplyForm } from "@/components/site/ServiceApplyForm";

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await guardPublicAccess();
  const { slug } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const category = await prisma.serviceCategory.findUnique({
    where: { slug },
    include: { providers: { where: { status: "APPROVED" } } },
  });
  if (!category) notFound();
  return (
    <div className="shell">
      <div className="panel">
        <h1>{locale === "CN" ? category.nameZh : category.nameEn}</h1>
        <p>{locale === "CN" ? category.summaryZh : category.summaryEn}</p>
        <h3>{dict.auctionProcess}</h3>
        <pre style={{ whiteSpace: "pre-wrap" }}>{locale === "CN" ? category.processZh : category.processEn}</pre>
        <h3>{dict.serviceProviders}</h3>
        {category.providers.map((provider) => (
          <div className="panel" key={provider.id}>
            <h4>{provider.name}</h4>
            <p>{provider.intro}</p>
            <ServiceApplyForm dict={dict} categoryId={category.id} providerId={provider.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
