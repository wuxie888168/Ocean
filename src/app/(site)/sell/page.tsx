import { redirect } from "next/navigation";
import { ListingForm } from "@/components/site/ListingForm";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { shipTypeName } from "@/lib/ship-types";

export default async function SellPage() {
  const member = await getMemberSession();
  if (!member) redirect("/login?next=/sell");
  const locale = await getLocale();
  const dict = t(locale);
  const types = await prisma.shipType.findMany({ where: { parentId: { not: null } }, orderBy: { nameEn: "asc" } });
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.publishSale}</h1>
        <ListingForm dict={dict} types={types.map((type) => ({ id: type.id, name: shipTypeName(type, locale) }))} />
      </div>
    </div>
  );
}
