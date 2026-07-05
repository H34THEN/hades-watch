import { redirect } from "next/navigation";

type Props = { params: Promise<{ characterId: string }> };

export default async function AuxiliaryPanzerTableAliasPage({ params }: Props) {
  const { characterId } = await params;
  redirect(`/arcane-tools/auxiliary-panzer/characters/${characterId}/play`);
}
