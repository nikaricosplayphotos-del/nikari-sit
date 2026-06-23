"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { getSiteAnalyticsDay } from "@/lib/analytics/siteDay";

const STORAGE_KEY = "nikari_site_view_day";

function shouldTrackPath(pathname: string) {
  return !pathname.startsWith("/admin") && !pathname.startsWith("/login") && !pathname.startsWith("/api");
}

export function SiteViewTracker() {
  const pathname = usePathname();
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current || !pathname || !shouldTrackPath(pathname)) {
      return;
    }

    const today = getSiteAnalyticsDay();

    try {
      if (sessionStorage.getItem(STORAGE_KEY) === today) {
        return;
      }
    } catch {
      // Ignore storage failures.
    }

    trackedRef.current = true;

    void fetch("/api/site/view", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname })
    })
      .then(() => {
        try {
          sessionStorage.setItem(STORAGE_KEY, today);
        } catch {
          // Ignore storage failures.
        }
      })
      .catch(() => undefined);
  }, [pathname]);

  return null;
}
