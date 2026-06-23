"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { PasswordField } from "@/components/auth/PasswordField";
import { evaluatePassword } from "@/lib/auth/passwordPolicy";
import { AuthFormHelpRow } from "@/components/auth/AuthFormHelpRow";
import { AuthNotice, PENDING_ACCOUNT_SIGNUP_MESSAGE } from "@/components/auth/AuthNotice";
import {
  authFormShellClass,
  authInputClass,
  authLabelClass,
  authSubmitButtonClass
} from "@/components/auth/authFormStyles";
import { signUpAction } from "@/services/authActions";

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUpAction, {});
  const [password, setPassword] = useState("");
  const passwordValid = useMemo(() => evaluatePassword(password).isValid, [password]);

  if (state.success) {
    return (
      <div className={`${authFormShellClass} text-center`}>
        <p className="rounded-2xl border border-success/30 bg-success/10 p-4 text-left text-sm leading-relaxed text-success sm:text-center">
          {state.success ?? PENDING_ACCOUNT_SIGNUP_MESSAGE}
        </p>
        <Link href="/login?pending=1" className={`${authSubmitButtonClass} mt-2 inline-flex items-center justify-center`}>
          IR PARA LOGIN
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className={authFormShellClass}>
      <label className={authLabelClass}>
        Nome
        <input
          type="text"
          name="displayName"
          autoComplete="name"
          required
          maxLength={48}
          className={authInputClass}
        />
      </label>

      <label className={authLabelClass}>
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          inputMode="email"
          placeholder="seu@email.com"
          className={authInputClass}
        />
      </label>

      <AuthNotice tone="info">
        Só serão aceitas contas com email real. Não use apelido ou nome de usuário no campo de email.
      </AuthNotice>

      <PasswordField value={password} onChange={setPassword} disabled={isPending} />

      {state.error ? (
        <p className="rounded-2xl border border-error/30 bg-error/10 p-3 text-sm leading-relaxed text-error">
          {state.error}
        </p>
      ) : null}

      <AuthFormHelpRow variant="signup" label="Por que criar conta?" />

      <button type="submit" disabled={isPending || !passwordValid} className={authSubmitButtonClass}>
        {isPending ? "CRIANDO..." : "CRIAR CONTA"}
      </button>

      <p className="text-center text-sm leading-relaxed text-foreground/50">
        Já tem conta?{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
