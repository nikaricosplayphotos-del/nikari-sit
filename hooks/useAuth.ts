"use client";

import { useAuthContext } from "@/contexts/AuthContext";

/** Sessão compartilhada — uma única chamada a /api/auth/me por carregamento. */
export function useAuth() {
  return useAuthContext();
}
