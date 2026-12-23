import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { refreshAuctionStatus } from "@/lib/auction";
import { formatBuildDate, formatDimensions } from "@/lib/mask";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { getMemberSession } from "@/lib/auth";
import { AuctionActions } from "@/components/site/AuctionActions";
import { shipTypeName } from "@/lib/ship-types";

export default async function AuctionDetailPage({ params }: { params: Promise<{ code: string }> }) {
  await guardPublicAccess();
  const { code } = await params;
  const locale = await getLocale();
  const dict = t(locale);
  const member = await getMemberSession();
  const found = await prisma.auctionLot.findFirst({
    where: { OR: [{ code: code.toUpperCase() }, { slug: code }] },
  });
  if (!found) notFound();
  await refreshAuctionStatus(found.id);
  const lot = await prisma.auctionLot.findUnique({
    where: { id: found.id },
    include: { shipType: true, bids: { orderBy: { createdAt: "desc" }, take: 10, include: { member: true } } },
  });
  if (!lot) notFound();
  const application = member
    ? await prisma.auctionApplication.findUnique({
        where: { lotId_memberId: { lotId: lot.id, memberId: member.memberId } },
      })
    : null;
  const title =
    locale === "CN"
      ? `竞价：${lot.dwt ?? ""}吨${shipTypeName(lot.shipType, locale)}`
      : lot.title;
  return (
    <div className="shell">
      <div className="panel">
        <h1>{title}</h1>
        <p>
          {dict.cols.auctionNo}: {lot.code} · {dict.listingStatus[lot.status as keyof typeof dict.listingStatus] || lot.status}
        </p>
        <p>
          {dict.startPrice}: {lot.currency} {lot.startPrice.toLocaleString()} · {dict.currentPrice}: {lot.currency}{" "}
          {lot.currentPrice.toLocaleString()} · {dict.deposit}: {lot.currency} {lot.depositAmount.toLocaleString()}
        </p>
        <table className="spec-table">
          <tbody>
            <tr><th>{dict.fields.shipType}</th><td>{shipTypeName(lot.shipType, locale)}</td></tr>
            <tr><th>{dict.fields.classSociety}</th><td>{lot.classSociety}</td></tr>
            <tr><th>{dict.fields.buildDate}</th><td>{formatBuildDate(lot.buildYear, lot.buildMonth)}</td></tr>
            <tr><th>{dict.fields.dimensions}</th><td>{formatDimensions(lot.loa, lot.beam, lot.depth)}</td></tr>
            <tr><th>{dict.fields.dwt}</th><td>{lot.dwt ?? "-"}</td></tr>
          </tbody>
        </table>
        <p>{lot.remarks}</p>
        <AuctionActions dict={dict} code={lot.code} loggedIn={!!member} applicationStatus={application?.status} />
        <h3>{dict.myAuctions}</h3>
        {lot.bids.map((bid) => (
          <p key={bid.id}>
            {bid.member.code} · {lot.currency} {bid.amount.toLocaleString()} · {bid.createdAt.toISOString().slice(0, 16)}
          </p>
        ))}
      </div>
    </div>
  );
}
