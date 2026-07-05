import { redirect } from "next/navigation";
import { requireApprovedAuth } from "@/lib/auth/session";

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerCharacterEditRedirect({ params }: Props) {
  await requireApprovedAuth();
  const { characterId } = await params;
  redirect(`/arcane-tools/auxiliary-panzer/builder/${characterId}`);
}
