import { redirect } from "next/navigation";

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerAdvanceAliasPage({ params }: Props) {
  const { characterId } = await params;
  redirect(`/arcane-tools/auxiliary-panzer/characters/${characterId}/level-up`);
}
