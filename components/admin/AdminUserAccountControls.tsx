"use client";

import { useMemo, useState, useTransition } from "react";
import { CosplayerLinkPicker } from "@/components/admin/CosplayerLinkPicker";
import { PasswordField } from "@/components/auth/PasswordField";
import {
  adminLinkUserCosplayerAction,
  adminSetSiteOwnerAction,
  adminSetUserProfileThemeAction,
  adminUpdateUserEmailAction,
  adminUpdateUserPasswordAction
} from "@/services/authActions";
import { ASSIGNABLE_THEMES } from "@/lib/themes/catalog";
import { evaluatePassword } from "@/lib/auth/passwordPolicy";
import type { AdminUserRow } from "@/lib/types";

type CosplayerOption = {
  slug: string;
  cosplayer: string;
  photo_count: number;
};

type AdminUserAccountControlsProps = {
  user: AdminUserRow;
  cosplayers: CosplayerOption[];
  variant?: "standalone" | "embedded";
  onUpdated: (patch: Partial<AdminUserRow>) => void;
  onNotice: (message: string, tone: "success" | "error") => void;
  onClose?: () => void;
};

const sectionClass = "rounded-2xl border border-foreground/8 bg-black/30 p-4";
const sectionTitleClass = "text-[10px] font-black uppercase tracking-[0.16em] text-foreground/40";
const actionButtonClass =
  "w-full rounded-xl bg-foreground/10 px-3 py-2.5 text-xs font-bold text-foreground/80 transition hover:bg-foreground/[0.14] disabled:cursor-not-allowed disabled:opacity-40";
const primaryActionClass =
  "w-full rounded-xl bg-accent/15 px-3 py-2.5 text-xs font-bold text-[var(--accent-bright)] transition hover:bg-accent/22 disabled:cursor-not-allowed disabled:opacity-40";

export function AdminUserAccountControls({
  user,
  cosplayers,
  variant = "standalone",
  onUpdated,
  onNotice,
  onClose
}: AdminUserAccountControlsProps) {
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState(user.email);
  const [linkedSlug, setLinkedSlug] = useState(user.linked_cosplayer_slug ?? "");
  const [profileThemeId, setProfileThemeId] = useState(user.profile_theme_id ?? "");
  const [isSiteOwner, setIsSiteOwner] = useState(Boolean(user.is_site_owner));
  const [isPending, startTransition] = useTransition();
  const passwordValid = useMemo(() => evaluatePassword(newPassword).isValid, [newPassword]);

  function runAction(action: () => Promise<void>, successMessage: string) {
    startTransition(async () => {
      try {
        await action();
        onNotice(successMessage, "success");
      } catch (error) {
        onNotice(error instanceof Error ? error.message : "Falha na operação.", "error");
      }
    });
  }

  return (
    <div
      className={
        variant === "embedded"
          ? "rounded-2xl border border-foreground/8 bg-foreground/[0.02] p-4 sm:p-5"
          : "rounded-2xl border border-accent/25 bg-background/95 p-4 sm:p-5"
      }
    >
      {variant === "standalone" ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-foreground/8 pb-4">
          <div>
            <p className={sectionTitleClass}>Gerenciar conta</p>
            <p className="mt-1 text-base font-semibold text-foreground">{user.display_name ?? "Sem nome"}</p>
            <p className="text-sm text-foreground/45">{user.email}</p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-foreground/12 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground/50 transition hover:text-foreground/80"
            >
              Fechar
            </button>
          ) : null}
        </div>
      ) : (
        <p className={sectionTitleClass}>Editar conta</p>
      )}

      <div className={`grid gap-4 lg:grid-cols-2 ${variant === "embedded" ? "mt-4" : "mt-4"}`}>
        <section className={sectionClass}>
          <p className={sectionTitleClass}>Perfil vinculado</p>
          <p className="mt-2 text-xs leading-relaxed text-foreground/45">
            Card do cosplayer no perfil público. Um vínculo por conta.
          </p>
          <div className="mt-3 space-y-2">
            <CosplayerLinkPicker value={linkedSlug} onChange={setLinkedSlug} options={cosplayers} />
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                runAction(
                  async () => {
                    await adminLinkUserCosplayerAction(user.id, linkedSlug || null);
                    onUpdated({ linked_cosplayer_slug: linkedSlug || null });
                  },
                  linkedSlug ? "Cosplayer vinculado." : "Vínculo removido."
                )
              }
              className={primaryActionClass}
            >
              Salvar vínculo
            </button>
          </div>
        </section>

        <section className={sectionClass}>
          <p className={sectionTitleClass}>Card personalizado</p>
          <p className="mt-2 text-xs leading-relaxed text-foreground/45">
            Para fotógrafos ou contas sem cosplayer no acervo. Ex.: Abyssal Tide.
          </p>
          <div className="mt-3 space-y-2">
            <select
              value={profileThemeId}
              onChange={(event) => setProfileThemeId(event.target.value)}
              className="w-full rounded-xl border border-foreground/10 bg-foreground/[0.04] px-3 py-2.5 text-sm text-foreground"
            >
              <option value="">Sem card personalizado</option>
              {ASSIGNABLE_THEMES.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.emoji} {theme.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                runAction(
                  async () => {
                    await adminSetUserProfileThemeAction(user.id, profileThemeId || null);
                    onUpdated({ profile_theme_id: profileThemeId || null });
                  },
                  profileThemeId ? "Card personalizado atribuído." : "Card personalizado removido."
                )
              }
              className={primaryActionClass}
            >
              Salvar card
            </button>
            <label className="flex items-center gap-2 text-xs text-foreground/65">
              <input
                type="checkbox"
                checked={isSiteOwner}
                onChange={(event) => setIsSiteOwner(event.target.checked)}
                className="rounded border-foreground/20"
              />
              Destacar como fotógrafo / criador do site
            </label>
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                runAction(
                  async () => {
                    await adminSetSiteOwnerAction(user.id, isSiteOwner);
                    onUpdated({ is_site_owner: isSiteOwner });
                  },
                  isSiteOwner ? "Perfil marcado como criador do site." : "Destaque de criador removido."
                )
              }
              className={actionButtonClass}
            >
              Salvar destaque
            </button>
          </div>
        </section>

        <section className={sectionClass}>
          <p className={sectionTitleClass}>Senha</p>
          <p className="mt-2 text-xs text-foreground/45">Defina uma nova senha para o usuário.</p>
          <div className="mt-3 space-y-2">
            <PasswordField value={newPassword} onChange={setNewPassword} disabled={isPending} />
            <button
              type="button"
              disabled={isPending || !passwordValid}
              onClick={() =>
                runAction(async () => {
                  await adminUpdateUserPasswordAction(user.id, newPassword);
                  setNewPassword("");
                }, "Senha do usuário atualizada.")
              }
              className={actionButtonClass}
            >
              Definir senha
            </button>
          </div>
        </section>

        <section className={sectionClass}>
          <p className={sectionTitleClass}>Email</p>
          <p className="mt-2 text-xs text-foreground/45">Troca imediata do email de login.</p>
          <div className="mt-3 space-y-2">
            <input
              type="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              className="w-full rounded-xl border border-foreground/10 bg-foreground/[0.04] px-3 py-2.5 text-sm text-foreground"
            />
            <button
              type="button"
              disabled={isPending || !newEmail.trim()}
              onClick={() =>
                runAction(async () => {
                  await adminUpdateUserEmailAction(user.id, newEmail.trim());
                  onUpdated({ email: newEmail.trim().toLowerCase() });
                }, "Email do usuário atualizado.")
              }
              className={actionButtonClass}
            >
              Definir email
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
