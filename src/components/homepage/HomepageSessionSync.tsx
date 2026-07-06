"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

/**
 * If the nav session is authenticated but the server rendered the public gate
 * (stale cache, cookie timing, etc.), trigger one refresh to re-resolve `/`.
 */
export function HomepageSessionSync({ serverHasUser }: { serverHasUser: boolean }) {
  const { status } = useSession();
  const router = useRouter();
  const refreshed = useRef(false);

  useEffect(() => {
    if (refreshed.current) return;
    if (status === "authenticated" && !serverHasUser) {
      refreshed.current = true;
      router.refresh();
    }
  }, [status, serverHasUser, router]);

  return null;
}
