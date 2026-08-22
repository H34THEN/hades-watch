import { Suspense } from "react";
import { CompanionCallbackClient } from "@/components/xenobiology/CompanionCallbackClient";

export const metadata = {
  title: "Companion Authorization Received",
  robots: { index: false, follow: false },
};

export default function CompanionCallbackPage() {
  return (
    <Suspense fallback={<p className="p-8 font-mono text-sm">Returning to companion…</p>}>
      <CompanionCallbackClient />
    </Suspense>
  );
}
