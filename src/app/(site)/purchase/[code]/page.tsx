import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/site/InquiryForm";
import { prisma } from "@/lib/prisma";
import { getPublishedPurchase, presentPurchase } from "@/lib/listings";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getViewer } from "@/lib/viewer";

export default async function PurchaseDetailPage({ params }: { params: Promise<{ code: string }> }) {
  await guardPublicAccess();
  const { code } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const viewer = await getViewer();
  const row = (await getPublishedPurchase(code.toUpperCase())) || (await getPublishedPurchase(code));
  if (!row) notFound();
  await prisma.purchaseRequest.update({ where: { id: row.id }, data: { viewCount: { increment: 1 } } });
  const item = presentPurchase(row, viewer, locale);
  return (
    <div className="shell">
      <p className="muted">
        <Link href="/purchase">{dict.nav.purchase}</Link> / {item.code}
      </p>
      <div className="panel">
        <h1>{item.title}</h1>
        <p>
          {dict.fields.budget}: {item.budget}
        </p>
        <table className="spec-table">
          <tbody>
            {[
              [dict.fields.shipType, item.shipType],
              [dict.fields.classSociety, item.classSociety],
              [dict.fields.area, item.navigationArea],
              [dict.fields.buildPlace, item.buildPlace],
              [dict.cols.year, item.yearRange],
              [dict.fields.dwt, item.dwtRange],
              [dict.fields.contactName, item.contactName],
              [dict.fields.contactPhone, item.contactPhone],
            ].map(([label, value]) => (
              <tr key={String(label)}>
                <th>{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{item.remarks}</p>
        <InquiryForm dict={dict} targetName={item.title} targetCode={item.code} targetType="PURCHASE" />
      </div>
    </div>
  );
}
