import { redirect } from "next/navigation";
import { PurchaseForm } from "@/components/site/PurchaseForm";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { shipTypeName } from "@/lib/ship-types";

export default async function BuyPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login?next=/buy");
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member) redirect("/login?next=/buy");
  const locale = await getLocale();
  const dict = t(locale);
  const types = await prisma.shipType.findMany({ where: { parentId: { not: null } }, orderBy: { nameEn: "asc" } });
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.publishPurchase}</h1>
        <PurchaseForm
          dict={dict}
          types={types.map((type) => ({ id: type.id, name: shipTypeName(type, locale) }))}
          defaults={{ name: member.name, phone: member.phone, email: member.email }}
        />
      </div>
    </div>
  );
}
