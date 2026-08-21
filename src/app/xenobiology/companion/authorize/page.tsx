import { PageShell } from "@/components/layout/PageShell";
import { CompanionAuthorizePanel } from "@/components/xenobiology/CompanionAuthorizePanel";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { requireApprovedAuth } from "@/lib/auth/session";
import { validateAuthorizationRequest } from "@/lib/xenobiology/companion/auth";
import { CompanionBridgeError } from "@/lib/xenobiology/companion/errors";
import { isAllowedRedirectUri } from "@/lib/xenobiology/companion/client-registry";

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

export default async function CompanionAuthorizePage({ searchParams }: { searchParams: SearchParams }) {
  await requireApprovedAuth();
  const params = await searchParams;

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
          subtitle="Approve or deny Xenobiome Forge companion access."
        />
        {errorMessage ? (
          <section className={`${styles.panel} ${styles.panelWarning} max-w-xl`}>
            <h1 className={styles.cardTitle}>Authorization Request Rejected</h1>
            <p className={styles.cardCopy}>{errorMessage}</p>
          </section>
        ) : (
          <CompanionAuthorizePanel params={request} />
        )}
      </XenobiologyShell>
    </PageShell>
  );
}
