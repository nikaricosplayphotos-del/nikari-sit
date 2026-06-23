"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { adminPrefetchRoutes } from "@/lib/navigation/adminNav";

type AdminNavigationContextValue = {
  pendingHref: string | null;
  beginNavigation: (href: string) => void;
};

const AdminNavigationContext = createContext<AdminNavigationContextValue | null>(null);

export function AdminNavigationProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    adminPrefetchRoutes.forEach((href) => {
      router.prefetch(href);
    });
  }, [router]);

  const beginNavigation = useCallback(
    (href: string) => {
      if (href === pathname) {
        return;
      }

      if (href !== "/admin" && pathname.startsWith(href)) {
        return;
      }

      setPendingHref(href);
    },
    [pathname]
  );

  const value = useMemo(
    () => ({
      pendingHref,
      beginNavigation
    }),
    [pendingHref, beginNavigation]
  );

  return (
    <AdminNavigationContext.Provider value={value}>
      {pendingHref ? (
        <div
          className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden bg-foreground/5 lg:left-64"
          aria-hidden
        >
          <div className="admin-route-progress-bar h-full w-1/3 bg-accent" />
        </div>
      ) : null}
      {children}
    </AdminNavigationContext.Provider>
  );
}

export function useAdminNavigation() {
  const context = useContext(AdminNavigationContext);

  if (!context) {
    throw new Error("useAdminNavigation must be used within AdminNavigationProvider.");
  }

  return context;
}
