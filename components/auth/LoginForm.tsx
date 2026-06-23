"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthFormHelpRow } from "@/components/auth/AuthFormHelpRow";
import { AuthNotice, PENDING_ACCOUNT_LOGIN_MESSAGE } from "@/components/auth/AuthNotice";
import {
  authFormShellClass,
  authInputClass,
  authLabelClass,
  authSubmitButtonClass
} from "@/components/auth/authFormStyles";
import { signInAction } from "@/services/authActions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/";
  const showPendingBanner = searchParams.get("pending") === "1";
  const isAdminFlow = redirectTo.startsWith("/admin");
  const [state, formAction, isPending] = useActionState(signInAction, {});

  const showTopPendingNotice = !isAdminFlow && showPendingBanner && !state.error;
  const messageTone =
    state.notice === "pending" ? "pending" : state.notice === "blocked" ? "blocked" : "error";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 sm:gap-4">
      {showTopPendingNotice ? <AuthNotice tone="pending">{PENDING_ACCOUNT_LOGIN_MESSAGE}</AuthNotice> : null}

      <form action={formAction} className={authFormShellClass}>
        <input type="hidden" name="redirectTo" value={redirectTo} />

        <label className={authLabelClass}>
          Email
          <input type="email" name="email" autoComplete="email" required className={authInputClass} />
        </label>

        <label className={authLabelClass}>
          Senha
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            className={authInputClass}
          />
        </label>

        {state.error ? <AuthNotice tone={messageTone}>{state.error}</AuthNotice> : null}

        <button type="submit" disabled={isPending} className={authSubmitButtonClass}>
          {isPending ? "ENTRANDO..." : isAdminFlow ? "ENTRAR NO ADMIN" : "ENTRAR"}
        </button>

        {!isAdminFlow ? (
          <div className="space-y-3 border-t border-foreground/8 pt-4">
            <p className="text-center text-sm leading-relaxed text-foreground/50">
              Ainda não tem conta?{" "}
              <Link href="/signup" className="font-semibold text-accent hover:underline">
                Criar conta
              </Link>
            </p>
            <p className="text-center text-xs leading-relaxed text-foreground/40">
              Administração:{" "}
              <Link href="/admin" className="font-semibold text-foreground/55 hover:text-accent hover:underline">
                /admin
              </Link>
            </p>
            <AuthFormHelpRow variant="signup" label="Por que criar conta?" />
          </div>
        ) : null}
      </form>
    </div>
  );
}
