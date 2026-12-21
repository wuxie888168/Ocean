import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getMemberSession } from "@/lib/auth";
import { getLocale, t } from "@/lib/i18n";

export default async function MemberPage() {
  const member = await getMemberSession();
  if (!member) redirect("/login");
  const dict = t(await getLocale());
  const inquiries = await prisma.inquiry.findMany({
    where: { OR: [{ memberId: member.memberId }, { email: member.email }] },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="panel">
      <h2>{dict.memberTitle}</h2>
      <p>
        {member.name} · {member.email} · {member.code}
      </p>
      <h3>{dict.myInquiries}</h3>
      {inquiries.length ? (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Target</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.targetName || "-"}</td>
                  <td>{row.status}</td>
                  <td>{row.createdAt.toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">{dict.empty}</div>
      )}
    </div>
  );
}
