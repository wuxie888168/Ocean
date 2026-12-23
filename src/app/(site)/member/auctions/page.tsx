import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function MemberAuctionsPage() {
  const session = await getMemberSession();
  if (!session) redirect("/login");
  const dict = t(await getLocale());
  const [apps, bids] = await Promise.all([
    prisma.auctionApplication.findMany({ where: { memberId: session.memberId }, include: { lot: true } }),
    prisma.auctionBid.findMany({ where: { memberId: session.memberId }, include: { lot: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="shell">
      <div className="panel">
        <h1>{dict.myAuctions}</h1>
        <h3>{dict.applications}</h3>
        {apps.length ? (
          apps.map((app) => (
            <p key={app.id}>
              {app.lot.code} · {app.status === "DEPOSIT_CONFIRMED" ? dict.deposit : dict.depositPending}
            </p>
          ))
        ) : (
          <div className="empty">{dict.empty}</div>
        )}
        <h3>{dict.bids}</h3>
        {bids.length ? (
          bids.map((bid) => (
            <p key={bid.id}>
              {bid.lot.code} · {bid.amount}
            </p>
          ))
        ) : (
          <div className="empty">{dict.empty}</div>
        )}
      </div>
    </div>
  );
}
