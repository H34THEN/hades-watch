"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CommandButton } from "@/components/terminal/CommandButton";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";

/**
 * Browser fallback when Android App Links do not auto-open the companion.
 * Preserves code/state and offers an explicit intent handoff into Xenobiome Forge.
 */
export function CompanionCallbackClient() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const deepLink = useMemo(() => {
    const params = new URLSearchParams();
    if (code) params.set("code", code);
    if (state) params.set("state", state);
    if (error) params.set("error", error);
    const query = params.toString();
    return `https://hadeswatch.com/xenobiology/companion/callback${query ? `?${query}` : ""}`;
  }, [code, state, error]);

  const intentLink = useMemo(() => {
    const encoded = encodeURIComponent(deepLink.replace(/^https:\/\//, ""));
    // Opens the verified HTTPS App Link into the companion package when possible.
    return `intent://${deepLink.replace(/^https:\/\//, "")}#Intent;scheme=https;package=com.heathen.xenobiomeforge;S.browser_fallback_url=${encoded};end`;
  }, [deepLink]);

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow="Companion Bridge"
          title="Authorization Received"
          subtitle="Return to Xenobiome Forge on your field terminal."
        />
        <section className={`${styles.panel} max-w-xl`}>
          {error ? (
            <p className={styles.cardCopy}>
              Authorization was denied or failed ({error}). Return to Xenobiome Forge and try Connect again.
            </p>
          ) : code && state ? (
            <>
              <p className={styles.cardCopy}>
                Authorization code received. Open Xenobiome Forge to finish the secure token exchange.
              </p>
              <p className={`${styles.cardCopy} mt-3 text-muted-foreground`}>
                No access tokens are shown in the browser. If the app did not open automatically, tap the
                button below.
              </p>
              <div className="mt-6">
                <a href={intentLink}>
                  <CommandButton type="button">Open Xenobiome Forge</CommandButton>
                </a>
              </div>
            </>
          ) : (
            <p className={styles.cardCopy}>
              Waiting for authorization parameters. If you opened this page directly, start Connect from
              Xenobiome Forge instead.
            </p>
          )}
        </section>
      </XenobiologyShell>
    </PageShell>
  );
}
