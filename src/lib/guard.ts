import { redirect } from "next/navigation";
import { getMemberSession } from "./auth";
import { getMemberAccess } from "./settings";

export async function guardPublicAccess() {
  const access = await getMemberAccess();
  const member = await getMemberSession();
  if (access.forceLogin && !member) redirect("/login");
  if (!access.guestViewShips && !member) redirect("/login");
  return { access, member };
}

export async function requireMemberPage() {
  const member = await getMemberSession();
  if (!member) redirect("/login");
  return member;
}
