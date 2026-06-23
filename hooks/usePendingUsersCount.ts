"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ADMIN_USERS_CHANGED_EVENT } from "@/lib/admin/updateAdminUserStatus";

export function usePendingUsersCount(initialCount = 0) {
  const pathname = usePathname();
  const [count, setCount] = useState(initialCount);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/users/pending-count", { cache: "no-store" });

      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as { count?: number };

      if (typeof payload.count === "number") {
        setCount(payload.count);
      }
    } catch {
      // Mantém último valor conhecido.
    }
  }, []);

  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  useEffect(() => {
    void refresh();
  }, [pathname, refresh]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refresh();
    }, 20_000);

    const handleUsersChanged = () => {
      void refresh();
    };

    window.addEventListener(ADMIN_USERS_CHANGED_EVENT, handleUsersChanged);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener(ADMIN_USERS_CHANGED_EVENT, handleUsersChanged);
    };
  }, [refresh]);

  return count;
}
