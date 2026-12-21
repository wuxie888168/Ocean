import { redirect } from "next/navigation";
import type { ContentType } from "@prisma/client";
import { getMemberSession } from "./auth";
import { getMemberAccess } from "./settings";

export async function guardPublicAccess(type?: ContentType) {
  const access = await getMemberAccess();
  const member = await getMemberSession();
  if (access.forceLogin && !member) redirect("/login");
  if (type === "SHIP" && !access.guestViewShips && !member) redirect("/login");
  if (type === "PRODUCT" && !access.guestViewProducts && !member) redirect("/login");
  return { access, member };
}
