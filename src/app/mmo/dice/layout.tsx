import { DiceShell } from "@/components/mmo/dice/DiceShell";

export const metadata = {
  title: "Dice Against the Fates",
  description: "Roll against the thread. Fictional Edicts only — no real-money gambling.",
};

export default function DiceLayout({ children }: { children: React.ReactNode }) {
  return <DiceShell>{children}</DiceShell>;
}
