import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function ServicesPage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const rows = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="shell">
      <div className="toolbar">
        <h1>{dict.nav.services}</h1>
        <Link className="btn" href="/services/apply">
          {dict.becomeProvider}
        </Link>
      </div>
      <div className="card-grid">
        {rows.map((item) => (
          <Link className="ship-card" key={item.id} href={`/services/${item.slug}`}>
            <h3>{locale === "CN" ? item.nameZh : locale === "TL" ? item.nameTl : item.nameEn}</h3>
            <p className="muted">{locale === "CN" ? item.summaryZh : item.summaryEn}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
