"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { SettingsIcon } from "@/components/admin/AdminIcons";
import { PasswordField } from "@/components/auth/PasswordField";
import { evaluatePassword } from "@/lib/auth/passwordPolicy";
import { updateOwnEmailAction, updateOwnPasswordAction } from "@/services/authActions";

type SettingsView = "menu" | "password" | "email";
type SettingsVariant = "default" | "spirit-blossom";

const defaultStyles = {
  overlay: "bg-black/70 backdrop-blur-[2px]",
  panel:
    "max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[1.35rem] border border-foreground/10 bg-surface-panel p-5 shadow-2xl sm:rounded-[1.35rem] sm:p-6",
  eyebrow: "font-display text-[10px] font-black uppercase tracking-[0.28em] text-accent",
  title: "mt-1 font-display text-lg font-black uppercase tracking-[0.08em] text-foreground sm:text-xl",
  back: "mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/45 transition hover:text-accent",
  close:
    "shrink-0 rounded-full border border-foreground/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground/45 hover:text-foreground/75",
  menuItem:
    "flex w-full items-center justify-between rounded-2xl border border-foreground/10 bg-surface-panel/40 px-4 py-3.5 text-left text-xs font-bold uppercase tracking-[0.12em] text-foreground/75 transition hover:border-accent/35 hover:text-accent",
  formShell: "mt-5 space-y-3 rounded-2xl border border-foreground/10 bg-surface-panel/40 p-4",
  label: "block text-[10px] font-black uppercase tracking-[0.14em] text-foreground/45",
  input:
    "mt-1 w-full rounded-xl border border-foreground/12 bg-surface-panel/60 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-accent/40",
  button:
    "rounded-xl border border-foreground/12 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/70 transition hover:border-accent/35 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40",
  chevron: "h-4 w-4 text-foreground/35",
  hint: "text-xs text-foreground/45",
  hintStrong: "text-foreground/70"
} as const;

const spiritStyles = {
  overlay: "bg-[#120812]/78 backdrop-blur-md",
  panel:
    "max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[1.35rem] border border-[#ffb7d5]/28 bg-[linear-gradient(165deg,rgba(45,16,48,0.98)_0%,rgba(59,21,72,0.96)_45%,rgba(37,16,52,0.98)_100%)] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_40px_rgba(244,114,182,0.14)] sm:rounded-[1.35rem] sm:p-6",
  eyebrow: "font-display text-[10px] font-black uppercase tracking-[0.32em] text-[#ffb7d5]",
  title:
    "mt-1 font-display text-lg font-black uppercase tracking-[0.1em] text-white sm:text-xl [text-shadow:0_2px_8px_rgba(0,0,0,0.45)]",
  back: "mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#ffb7d5]/70 transition hover:text-[#ffb7d5]",
  close:
    "shrink-0 rounded-full border border-[#ffb7d5]/30 bg-[#ffb7d5]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd6e7] transition hover:border-[#ffb7d5]/50 hover:bg-[#ffb7d5]/18",
  menuItem:
    "flex w-full items-center justify-between rounded-2xl border border-[#ffb7d5]/22 bg-[#ffb7d5]/6 px-4 py-3.5 text-left text-xs font-bold uppercase tracking-[0.12em] text-[#ffd6e7]/88 transition hover:border-[#ffb7d5]/45 hover:bg-[#ffb7d5]/12 hover:text-white",
  formShell: "mt-5 space-y-3 rounded-2xl border border-[#ffb7d5]/20 bg-black/20 p-4",
  label: "block text-[10px] font-black uppercase tracking-[0.14em] text-[#ffb7d5]/65",
  input:
    "mt-1 w-full rounded-xl border border-[#ffb7d5]/20 bg-[#1a0f18]/70 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#ffb7d5]/45",
  button:
    "rounded-xl border border-[#ffb7d5]/35 bg-[#ffb7d5]/12 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffb7d5] transition hover:border-[#ffb7d5]/55 hover:bg-[#ffb7d5]/22 disabled:cursor-not-allowed disabled:opacity-40",
  chevron: "h-4 w-4 text-[#ffb7d5]/45",
  hint: "text-xs text-white/45",
  hintStrong: "text-[#ffd6e7]/80"
} as const;

const iconTriggerClass =
  "shrink-0 rounded-full border border-foreground/12 p-2 text-foreground/55 transition hover:border-accent/35 hover:text-accent";

function Feedback({ message, tone }: { message: string; tone: "success" | "error" }) {
  const toneClass =
    tone === "success"
      ? "border-success/25 bg-success/10 text-success"
      : "border-error/25 bg-error/10 text-error";

  return (
    <p className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${toneClass}`} role="status">
      {message}
    </p>
  );
}

function ChevronRight({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M9.5 7.5 14 12l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function UserAccountSettings({
  currentEmail,
  canEditAvatar = false,
  onEditAvatar,
  triggerClassName,
  variant = "default"
}: {
  currentEmail: string;
  canEditAvatar?: boolean;
  onEditAvatar?: () => void;
  triggerClassName?: string;
  variant?: SettingsVariant;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<SettingsView>("menu");
  const [passwordState, passwordAction, isPasswordPending] = useActionState(updateOwnPasswordAction, {});
  const [emailState, emailAction, isEmailPending] = useActionState(updateOwnEmailAction, {});
  const [newPassword, setNewPassword] = useState("");
  const passwordValid = useMemo(() => evaluatePassword(newPassword).isValid, [newPassword]);
  const styles = variant === "spirit-blossom" ? spiritStyles : defaultStyles;

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (view === "menu") {
          setOpen(false);
          return;
        }

        setView("menu");
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, view]);

  function closeModal() {
    setOpen(false);
    setView("menu");
  }

  function handleEditAvatar() {
    closeModal();
    onEditAvatar?.();
  }

  const viewTitle =
    view === "password" ? "Trocar senha" : view === "email" ? "Trocar email" : "Configurações";

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[500] flex items-end justify-center p-0 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-settings-title"
          >
            <button
              type="button"
              className={`absolute inset-0 ${styles.overlay}`}
              aria-label="Fechar configurações"
              onClick={closeModal}
            />

            <div className={`relative z-[1] ${styles.panel}`}>
              {variant === "spirit-blossom" ? (
                <div
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#ffb7d5]/45 to-transparent"
                  aria-hidden
                />
              ) : null}

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {view !== "menu" ? (
                    <button type="button" onClick={() => setView("menu")} className={styles.back}>
                      ← Voltar
                    </button>
                  ) : null}
                  <p className={styles.eyebrow}>{variant === "spirit-blossom" ? "Conta · Spirit Blossom" : "Conta"}</p>
                  <h2 id="account-settings-title" className={styles.title}>
                    {viewTitle}
                  </h2>
                </div>
                <button type="button" onClick={closeModal} className={styles.close}>
                  Fechar
                </button>
              </div>

              {view === "menu" ? (
                <div className="mt-5 space-y-2">
                  <button type="button" onClick={() => setView("password")} className={styles.menuItem}>
                    Trocar senha
                    <ChevronRight className={styles.chevron} />
                  </button>
                  <button type="button" onClick={() => setView("email")} className={styles.menuItem}>
                    Trocar email
                    <ChevronRight className={styles.chevron} />
                  </button>
                  {canEditAvatar && onEditAvatar ? (
                    <button type="button" onClick={handleEditAvatar} className={styles.menuItem}>
                      Alterar foto
                      <ChevronRight className={styles.chevron} />
                    </button>
                  ) : null}
                </div>
              ) : null}

              {view === "password" ? (
                <form action={passwordAction} className={styles.formShell}>
                  <label className={styles.label}>
                    Senha atual
                    <input
                      type="password"
                      name="currentPassword"
                      autoComplete="current-password"
                      required
                      className={styles.input}
                    />
                  </label>

                  <PasswordField
                    value={newPassword}
                    onChange={setNewPassword}
                    disabled={isPasswordPending}
                    name="newPassword"
                    label="Nova senha"
                  />

                  {passwordState.error ? <Feedback message={passwordState.error} tone="error" /> : null}
                  {passwordState.success ? <Feedback message={passwordState.success} tone="success" /> : null}

                  <button type="submit" disabled={isPasswordPending || !passwordValid} className={styles.button}>
                    {isPasswordPending ? "Salvando..." : "Atualizar senha"}
                  </button>
                </form>
              ) : null}

              {view === "email" ? (
                <form action={emailAction} className={styles.formShell}>
                  <p className={styles.hint}>
                    Email atual: <span className={styles.hintStrong}>{currentEmail}</span>
                  </p>

                  <label className={styles.label}>
                    Novo email
                    <input type="email" name="newEmail" autoComplete="email" required className={styles.input} />
                  </label>

                  {emailState.error ? <Feedback message={emailState.error} tone="error" /> : null}
                  {emailState.success ? <Feedback message={emailState.success} tone="success" /> : null}

                  <button type="submit" disabled={isEmailPending} className={styles.button}>
                    {isEmailPending ? "Salvando..." : "Atualizar email"}
                  </button>
                </form>
              ) : null}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={triggerClassName ?? iconTriggerClass}
        aria-label="Configurações da conta"
      >
        <SettingsIcon className="h-4 w-4" />
      </button>
      {modal}
    </>
  );
}
