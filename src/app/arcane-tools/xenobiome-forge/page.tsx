import { redirect } from "next/navigation";
import { XENOBIOME_FORGE_ROUTE } from "@/lib/xenobiology/constants";

export default function XenobiomeForgeArcaneAliasPage() {
  redirect(XENOBIOME_FORGE_ROUTE);
}
