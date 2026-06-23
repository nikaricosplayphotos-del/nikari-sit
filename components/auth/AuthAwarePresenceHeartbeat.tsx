"use client";

import { UserPresenceHeartbeat } from "@/components/auth/UserPresenceHeartbeat";
import { useAuth } from "@/hooks/useAuth";

/** Presença online só para usuários autenticados — evita POST em visitantes anônimos. */
export function AuthAwarePresenceHeartbeat() {
  const { isLoggedIn, isLoading, isViewingAsUser } = useAuth();

  if (isLoading || !isLoggedIn || isViewingAsUser) {
    return null;
  }

  return <UserPresenceHeartbeat />;
}
