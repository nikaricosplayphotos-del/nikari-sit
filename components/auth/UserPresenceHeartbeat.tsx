"use client";

import { useEffect } from "react";

const PRESENCE_INTERVAL_MS = 60_000;

export function UserPresenceHeartbeat() {
  useEffect(() => {
    let active = true;

    async function ping() {
      if (!active) {
        return;
      }

      try {
        await fetch("/api/auth/presence", { method: "POST", cache: "no-store" });
      } catch {
        // Ignora falhas de rede — próximo intervalo tenta de novo.
      }
    }

    void ping();
    const timer = window.setInterval(() => {
      void ping();
    }, PRESENCE_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
