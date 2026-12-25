import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/site/ListingForm";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";
import { listParentShipTypes } from "@/lib/catalog";

export default async function EditSellPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getMemberSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/sell/${id}`);
  const member = await prisma.member.findUnique({ where: { id: session.memberId } });
  if (!member) redirect(`/login?next=/sell/${id}`);
  const listing = await prisma.vesselListing.findUnique({
    where: { id },
    include: { shipType: true },
  });
  if (!listing || listing.memberId !== member.id) notFound();
  const locale = await getLocale();
  const dict = t(locale);
  const groups = await listParentShipTypes(locale);
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.editListing}</h1>
        <ListingForm
          dict={dict}
          locale={locale}
          kind={listing.kind}
          groups={groups}
          defaults={{ name: member.name, phone: member.phone, email: member.email, posterRole: member.posterRole }}
          initial={{
            id: listing.id,
            shipTypeId: listing.shipTypeId,
            parentId: listing.shipType.parentId || "",
            vesselName: listing.vesselName,
            imo: listing.imo,
            classSociety: listing.classSociety,
            flag: listing.flag,
            buildPlace: listing.buildPlace,
            buildYear: listing.buildYear,
            buildMonth: listing.buildMonth,
            navigationArea: listing.navigationArea,
            priceAmount: listing.priceAmount,
            priceCurrency: listing.priceCurrency,
            loa: listing.loa,
            beam: listing.beam,
            depth: listing.depth,
            draft: listing.draft,
            dwt: listing.dwt,
            gt: listing.gt,
            nt: listing.nt,
            remarks: listing.remarks,
            operatingStatus: listing.operatingStatus,
            maintenance: listing.maintenance,
            surveyNote: listing.surveyNote,
            contactName: listing.contactName,
            contactPhone: listing.contactPhone,
            contactEmail: listing.contactEmail,
            photos: Array.isArray(listing.photos) ? (listing.photos as string[]) : [],
            extraSpecs: (listing.extraSpecs || {}) as Record<string, unknown>,
          }}
        />
      </div>
    </div>
  );
}
