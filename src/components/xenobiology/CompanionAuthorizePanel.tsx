import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/xenobiology/xenobiology.module.css";
import {
  approveCompanionAuthorizationAction,
  denyCompanionAuthorizationAction,
} from "@/lib/actions/xenobiology-companion";
import { COMPANION_SCOPE_DEFINITIONS } from "@/lib/xenobiology/companion/scopes";
import type { AuthorizationRequestParams } from "@/lib/xenobiology/companion/auth";

export function CompanionAuthorizePanel({
  params,
  signedInAs,
  switchAccountHref,
}: {
  params: AuthorizationRequestParams;
  signedInAs: string;
  switchAccountHref?: string;
}) {
  const scopes = params.scope?.trim()
    ? params.scope.trim().split(/\s+/)
    : Object.keys(COMPANION_SCOPE_DEFINITIONS);

  return (
    <section className={`${styles.panel} max-w-xl`} aria-labelledby="companion-authorize-title">
      <p className={styles.eyebrow}>Companion Authorization</p>
      <h1 id="companion-authorize-title" className={styles.headerTitle}>
        Xenobiome Forge Companion
      </h1>
      <p className={styles.headerSubtitle}>Requesting access to your Hades Watch Xenobiology account.</p>

      <div className="mt-6 space-y-3 text-sm leading-relaxed">
        <p className="font-medium">
          Signed in as <span className="text-foreground">{signedInAs}</span>
        </p>
        <p className="text-muted-foreground">
          You must tap <strong>Authorize Companion</strong> to finish linking. Being logged into the website alone
          does not connect the Android app.
        </p>
        {switchAccountHref ? (
          <p className="text-muted-foreground">
            Wrong account? Use the site menu to <strong>Logout</strong>, then start Connect again from Xenobiome
            Forge (do not reload this page).
          </p>
        ) : null}
        <p className="font-medium">This connection allows the companion to:</p>
        <ul className="list-disc space-y-2 pl-5">
          {scopes.map((scope) => (
            <li key={scope}>
              {COMPANION_SCOPE_DEFINITIONS[scope as keyof typeof COMPANION_SCOPE_DEFINITIONS] ?? scope}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground">
          This connection does not grant access to the Stygian Reliquary.
        </p>
        <p className="text-muted-foreground">
          The companion cannot publish discoveries, submit canonical names, or moderate Compendium records through
          this authorization version.
        </p>
        <p className="text-muted-foreground">
          Device: <span className="text-foreground">{params.deviceName || "Companion Field Terminal"}</span>
        </p>
      </div>

      <div className={`${styles.ctaRow} mt-8 flex flex-wrap gap-3`}>
        <form action={approveCompanionAuthorizationAction.bind(null, params)}>
          <CommandButton type="submit">Authorize Companion</CommandButton>
        </form>
        <form action={denyCompanionAuthorizationAction.bind(null, params)}>
          <CommandButton type="submit" variant="secondary">
            Deny
          </CommandButton>
        </form>
      </div>
    </section>
  );
}
