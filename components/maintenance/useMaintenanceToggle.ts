"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setMaintenanceModeAction } from "@/services/adminActions";

export function useMaintenanceToggle(initialEnabled: boolean, initialEnabledAt: string | null) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [enabledAt, setEnabledAt] = useState(initialEnabledAt);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function applyToggle(nextEnabled: boolean) {
    if (isPending) return;

    setError("");

    startTransition(async () => {
      try {
        await setMaintenanceModeAction(nextEnabled);
        setEnabled(nextEnabled);
        setEnabledAt(nextEnabled ? new Date().toISOString() : null);
        router.refresh();
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Não foi possível atualizar o modo de manutenção."
        );
      }
    });
  }

  function toggle() {
    applyToggle(!enabled);
  }

  function disable() {
    applyToggle(false);
  }

  return { enabled, enabledAt, error, isPending, toggle, disable };
}
