import { redirect } from "next/navigation";
import { requireApprovedAuth } from "@/lib/auth/session";

export default async function AuxPanzerAliasPage() {
  await requireApprovedAuth();
  redirect("/arcane-tools/auxiliary-panzer");
}
