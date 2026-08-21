import { PageShell } from "@/components/layout/PageShell";
import { XenobiologyHeader, XenobiologyShell } from "@/components/xenobiology/XenobiologyShell";
import styles from "@/components/xenobiology/xenobiology.module.css";

export const metadata = {
  title: "Companion Authorization Received",
  robots: { index: false, follow: false },
};

export default function CompanionCallbackPage() {
  return (
    <PageShell variant="dashboard" scanlines>
      <XenobiologyShell backHref="/xenobiology" backLabel="Xenobiome Forge">
        <XenobiologyHeader
          eyebrow="Companion Bridge"
          title="Authorization Received"
          subtitle="Return to Xenobiome Forge on your field terminal."
        />
        <section className={`${styles.panel} max-w-xl`}>
          <p className={styles.cardCopy}>
            Authorization received. Return to Xenobiome Forge to complete the connection.
          </p>
          <p className={`${styles.cardCopy} mt-3 text-muted-foreground`}>
            No access tokens are displayed in the browser. The companion exchanges the one-time authorization code
            directly with the token endpoint.
          </p>
        </section>
      </XenobiologyShell>
    </PageShell>
  );
}
