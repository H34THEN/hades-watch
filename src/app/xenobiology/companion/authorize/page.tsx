import { PageShell } from "@/components/layout/PageShell";
import { CompanionAuthorizePanel } from "@/components/xenobiology/CompanionAuthorizePanel";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { getSessionUser, isApprovedUser } from "@/lib/auth/session";
import { validateAuthorizationRequest } from "@/lib/xenobiology/companion/auth";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import { isAllowedRedirectUri } from "@/lib/xenobiology/companion/client-registry";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Authorize Xenobiome Forge Companion",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readParam(params: Record<string, string | string[] | undefined>, key: string): string {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function buildAuthorizeReturnPath(params: Record<string, string | string[] | undefined>): string {
  const qs = new URLSearchParams();
  const keys = [
    "client_id",
    "redirect_uri",
    "code_challenge",
    "code_challenge_method",
    "state",
    "scope",
    "device_instance_id",
    "device_name",
    "platform",
  ];
  for (const key of keys) {
    const value = readParam(params, key);
    if (value) qs.set(key, value);
  }
  return `/xenobiology/companion/authorize?${qs.toString()}`;
}

export default async function CompanionAuthorizePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const returnPath = buildAuthorizeReturnPath(params);
  const loginUrl = `/login?callbackUrl=${encodeURIComponent(returnPath)}`;

  // Do not force-signOut mid-authorize — that broke Custom Tabs and dropped PKCE params.
  // Unauthenticated users go through login with a preserved return path.
  // Authenticated users must still tap Authorize Companion explicitly.
  const user = await getSessionUser();
  if (!user) {
    redirect(loginUrl);
  }
  if (!isApprovedUser(user)) {
    redirect("/pending-approval");
  }

  const request = {
    clientId: readParam(params, "client_id"),
    redirectUri: readParam(params, "redirect_uri"),
    codeChallenge: readParam(params, "code_challenge"),
    codeChallengeMethod: readParam(params, "code_challenge_method"),
    state: readParam(params, "state"),
    scope: readParam(params, "scope") || undefined,
    deviceInstanceId: readParam(params, "device_instance_id"),
    deviceName: readParam(params, "device_name"),
    platform: readParam(params, "platform") || undefined,
  };

  let errorMessage: string | null = null;
  try {
    validateAuthorizationRequest(request);
  } catch (error) {
    errorMessage =
      error instanceof CompanionBridgeError
        ? error.message
        : "Invalid companion authorization request.";
    if (!isAllowedRedirectUri(request.clientId, request.redirectUri)) {
      errorMessage = "Invalid companion authorization request.";
    }
  }

  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell
        backHref="/xenobiology/companion"
        backLabel="Field Uplink"
        currentPath="/xenobiology/companion/authorize"
        showWorkshopNav={false}
      >
        <XenobiologyHeader
          eyebrow="Field Uplink"
          title="Authorize Field Terminal"
          subtitle="Confirm your Hades Watch identity, then approve optional companion sync access."
          intro="This does not publish records or grant Reliquary access. Companion cannot register discoveries, assign names, or moderate."
        />
        {errorMessage ? (
          <section className={`${styles.panel} ${styles.panelWarning} max-w-xl`}>
            <h1 className={styles.cardTitle}>Authorization Request Rejected</h1>
            <p className={styles.cardCopy}>{errorMessage}</p>
            <p className={`${styles.cardCopy} mt-3 text-muted-foreground`}>
              Start Connect again from the companion. Do not reload this page after a failed handoff — the
              one-time authorization parameters will be missing.
            </p>
          </section>
        ) : (
          <CompanionAuthorizePanel
            params={request}
            signedInAs={user.name?.trim() || user.email}
            switchAccountHref={`/login?callbackUrl=${encodeURIComponent(returnPath)}`}
          />
        )}
      </XenobiologyShell>
    </PageShell>
  );
}
