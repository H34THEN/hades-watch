"use client";

import { useTransition } from "react";
import { CommandButton } from "@/components/terminal/CommandButton";
import styles from "@/components/xenobiology/xenobiology.module.css";
import { revokeCompanionDeviceAction } from "@/lib/actions/xenobiology-companion";
import { COMPANION_SCOPE_DEFINITIONS } from "@/lib/xenobiology/companion/scopes";

export type CompanionDeviceRow = {
  id: string;
  deviceName: string;
  clientId: string;
  platform: string | null;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string;
  revokedAt: string | null;
};

export function CompanionDevicesPanel({ devices }: { devices: CompanionDeviceRow[] }) {
  const [pending, startTransition] = useTransition();

  function revoke(sessionId: string) {
    if (
      !window.confirm(
        "Disconnecting this field terminal prevents future synchronization from that device. Existing Hades Watch field records will remain intact.",
      )
    ) {
      return;
    }
    startTransition(async () => {
      await revokeCompanionDeviceAction(sessionId);
      window.location.reload();
    });
  }

  if (!devices.length) {
    return (
      <section className={styles.panel} aria-labelledby="uplink-empty">
        <h2 id="uplink-empty" className={styles.cardTitle}>
          No connected terminals
        </h2>
        <p className={styles.cardCopy}>
          Approve a connection request from the Xenobiome Forge companion when you want private field sync.
          The website workshop works fully without any device linked.
        </p>
      </section>
    );
  }

  return (
    <section className={styles.panel} aria-labelledby="companion-devices-title">
      <h2 id="companion-devices-title" className={styles.cardTitle}>
        Connected Field Terminals
      </h2>
      <ul className="mt-4 space-y-4">
        {devices.map((device) => {
          const active = !device.revokedAt;
          return (
            <li key={device.id} className="border border-border/50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{device.deviceName}</p>
                  <p className="text-sm text-muted-foreground">{device.clientId}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Connected {new Date(device.createdAt).toLocaleString()} · Last active{" "}
                    {new Date(device.lastUsedAt).toLocaleString()}
                  </p>
                  <p className="mt-2 text-xs">
                    Status:{" "}
                    <span className={active ? "text-primary" : "text-muted-foreground"}>
                      {active ? "CONNECTED" : "REVOKED"}
                    </span>
                  </p>
                  <ul className="mt-2 list-disc pl-5 text-xs text-muted-foreground">
                    {device.scopes.map((scope) => (
                      <li key={scope}>
                        {COMPANION_SCOPE_DEFINITIONS[scope as keyof typeof COMPANION_SCOPE_DEFINITIONS] ?? scope}
                      </li>
                    ))}
                  </ul>
                </div>
                {active ? (
                  <CommandButton type="button" disabled={pending} onClick={() => revoke(device.id)}>
                    Disconnect
                  </CommandButton>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
