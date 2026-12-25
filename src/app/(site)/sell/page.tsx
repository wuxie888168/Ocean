import { redirect } from "next/navigation";
import { ListingForm } from "@/components/site/ListingForm";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { listParentShipTypes } from "@/lib/catalog";

export default async function SellPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getMemberSession();
  if (!session) redirect("/login?next=/sell");
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member) redirect("/login?next=/sell");
  const locale = await getLocale();
  const dict = t(locale);
  const raw = await searchParams;
  const kind = raw.kind === "NEWBUILDING" || raw.kind === "PROPOSED" ? raw.kind : "SECOND_HAND";
  const groups = await listParentShipTypes(locale);
  return (
    <div className="shell">
      <div className="panel">
        <h1>{kind === "SECOND_HAND" ? dict.publishSale : dict.publishNewbuilding}</h1>
        <ListingForm
          dict={dict}
          locale={locale}
          kind={kind}
          groups={groups}
          defaults={{ name: member.name, phone: member.phone, email: member.email, posterRole: member.posterRole }}
        />
      </div>
    </div>
  );
}
