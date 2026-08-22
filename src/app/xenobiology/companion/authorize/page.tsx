import { PageShell } from "@/components/layout/PageShell";
import { CompanionAuthorizePanel } from "@/components/xenobiology/CompanionAuthorizePanel";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { auth, signOut } from "@/lib/auth";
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
  // Never re-apply prompt=login after a successful fresh sign-in.
  return `/xenobiology/companion/authorize?${qs.toString()}`;
}

export default async function CompanionAuthorizePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const forceLogin = readParam(params, "prompt") === "login";
  const returnPath = buildAuthorizeReturnPath(params);
  const loginUrl = `/login?callbackUrl=${encodeURIComponent(returnPath)}`;

  const session = await auth();
  const hasSession = Boolean(session?.user);

  if (forceLogin && hasSession) {
    // Companion linking always requires an explicit credential challenge in the browser.
    await signOut({ redirectTo: loginUrl });
  }

  if (!hasSession && !forceLogin) {
    redirect(loginUrl);
  }
  if (!hasSession && forceLogin) {
    // After signOut redirect, or cold start with prompt=login and no cookie.
    redirect(loginUrl);
  }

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
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow="Companion Bridge"
          title="Field Terminal Authorization"
          subtitle="Sign in, then explicitly approve Xenobiome Forge companion access."
        />
        {errorMessage ? (
          <section className={`${styles.panel} ${styles.panelWarning} max-w-xl`}>
            <h1 className={styles.cardTitle}>Authorization Request Rejected</h1>
            <p className={styles.cardCopy}>{errorMessage}</p>
          </section>
        ) : (
          <CompanionAuthorizePanel
            params={request}
            signedInAs={user.name?.trim() || user.email}
          />
        )}
      </XenobiologyShell>
    </PageShell>
  );
}
