import { getSessionUser } from "@/lib/auth/session";
import { getUserSigilveinThemeUnlockKeys } from "@/lib/rewards/unlocks";
import { SigilveinThemeProvider } from "@/components/arcane-tools/sigilvein/SigilveinThemeProvider";

export default async function SigilveinLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  const unlockedKeys = user?.id ? await getUserSigilveinThemeUnlockKeys(user.id) : [];

  return <SigilveinThemeProvider unlockedKeys={unlockedKeys}>{children}</SigilveinThemeProvider>;
}
