import { Suspense } from "react";
import { SignupForm } from "@/components/auth/SignupForm";
import { AuthPageHeading } from "@/components/auth/AuthPageHeading";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

export default function SignupPage() {
  return (
    <AuthPageShell
      heading={
        <AuthPageHeading
          eyebrow="Comunidade NIKARI"
          title="Criar conta"
          description="Cadastro aberto com email real. Após criar a conta, aguarde aprovação do admin para acessar favoritos e perfis."
        />
      }
    >
      <Suspense>
        <SignupForm />
      </Suspense>
    </AuthPageShell>
  );
}
