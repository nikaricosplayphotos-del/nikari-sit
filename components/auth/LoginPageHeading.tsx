"use client";

import { useSearchParams } from "next/navigation";
import { AuthPageHeading } from "@/components/auth/AuthPageHeading";

export function LoginPageHeading() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/";
  const isAdminLogin = redirectTo.startsWith("/admin");

  return (
    <AuthPageHeading
      eyebrow={isAdminLogin ? "Acesso restrito" : "Comunidade NIKARI"}
      title={isAdminLogin ? "Admin NIKARI" : "Entrar"}
      description={isAdminLogin ? undefined : "Acesse favoritos e perfis de usuários com uma conta aprovada."}
    />
  );
}
