import { CharacterDossierPage } from "@/components/profile/CharacterDossierPage";
import { getDiceWalletSummary } from "@/lib/actions/dice-games";
import { requireAuth, isApprovedUser } from "@/lib/auth/session";
import { getDossierForUser } from "@/lib/queries/dossier";
import { getProfileWorldForUser } from "@/lib/queries/profile-world";
import { getUserRewardSummary } from "@/lib/rewards/grants";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Character Dossier" };

export default async function DossierRoutePage() {
  const user = await requireAuth();
  const [dossier, world, character, rewards, diceSummary, diceSessionCount] = await Promise.all([
    getDossierForUser(user.id),
    getProfileWorldForUser(user.id, { viewerId: user.id }),
    prisma.character.findUnique({
      where: { userId: user.id },
      select: { callsign: true, bio: true, isPublic: true, archetype: true },
    }),
    getUserRewardSummary(user.id),
    getDiceWalletSummary(user.id),
    prisma.diceGameSession.count({ where: { userId: user.id } }),
  ]);

  return (
    <CharacterDossierPage
      dossier={dossier}
      world={world}
      character={character}
      isApproved={isApprovedUser(user)}
      rewardStats={{
        avatarUnlocks: rewards.avatarUnlocks.length,
        titles: rewards.titles.length,
        loot: rewards.loot.length,
      }}
      diceWallet={{
        silverEdicts: diceSummary.silverEdicts,
        goldEdicts: diceSummary.goldEdicts,
        remainingSilverEdicts: diceSummary.remainingSilverEdicts,
        fatesRemaining: diceSummary.limits.fatesRemaining,
        cerberusRemaining: diceSummary.limits.cerberusRemaining,
        diceSessions: diceSessionCount,
      }}
    />
  );
}
