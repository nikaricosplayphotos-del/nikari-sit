import type { ReactNode } from "react";

type AuthNoticeProps = {
  tone?: "pending" | "error" | "blocked" | "info";
  children: ReactNode;
  className?: string;
};

const toneClasses = {
  pending: "border-warning/30 bg-warning/10 text-warning",
  error: "border-error/30 bg-error/10 text-error",
  blocked: "border-error/30 bg-error/10 text-error",
  info: "border-info/25 bg-info/10 text-info"
};

export function AuthNotice({ tone = "info", children, className = "" }: AuthNoticeProps) {
  return (
    <p
      className={`rounded-2xl border p-3.5 text-sm leading-relaxed sm:p-3 ${toneClasses[tone]} ${className}`}
    >
      {children}
    </p>
  );
}

export const PENDING_ACCOUNT_LOGIN_MESSAGE =
  "Sua conta foi criada e aguarda aprovação do admin. O login só funciona depois que a conta for liberada.";

export const PENDING_ACCOUNT_SIGNUP_MESSAGE =
  "Conta criada! Aguarde a aprovação do admin. Quando for liberada, volte aqui e faça login.";
