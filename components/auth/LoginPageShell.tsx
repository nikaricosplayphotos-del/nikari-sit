"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

type LoginPageShellProps = {
  heading: ReactNode;
  children: ReactNode;
  maintenanceEnabled?: boolean;
};

export function LoginPageShell({ heading, children, maintenanceEnabled = false }: LoginPageShellProps) {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/";
  const compact = maintenanceEnabled && redirectTo.startsWith("/admin");

  return (
    <AuthPageShell heading={heading} compact={compact}>
      {children}
    </AuthPageShell>
  );
}
