export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";

export default async function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return (
    <AdminShell name={session.name} role={session.role}>
      {children}
    </AdminShell>
  );
}
