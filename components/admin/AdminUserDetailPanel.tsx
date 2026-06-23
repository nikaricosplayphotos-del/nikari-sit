"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition, type ReactNode } from "react";
import { AdminUserAccountControls } from "@/components/admin/AdminUserAccountControls";
import { UserAvatar } from "@/components/users/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { formatPresenceLabel } from "@/lib/auth/userPresence";
import { deleteUserAction } from "@/services/authActions";
import { updateAdminUserStatus } from "@/lib/admin/updateAdminUserStatus";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { UserAccountStatus, Profile } from "@/lib/types";
import type { AdminUserDetail } from "@/services/userService";

type CosplayerOption = {
  slug: string;
  cosplayer: string;
  photo_count: number;
};

type AdminUserDetailPanelProps = {
  initialUser: AdminUserDetail;
};

type PanelNotice = {
  tone: "success" | "error";
  message: string;
};

const statusLabels: Record<UserAccountStatus, string> = {
  pending: "Pendente",
  active: "Ativo",
  blocked: "Bloqueado"
};

const roleLabels = {
  admin: "Administrador",
  user: "Usuário"
} as const;

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("pt-BR");
}

function sectionCard(title: string, children: ReactNode, className = "") {
  return (
    <section className={`rounded-2xl border border-foreground/8 bg-foreground/[0.03] p-4 sm:p-5 ${className}`.trim()}>
      <h3 className="text-[10px] font-black uppercase tracking-[0.16em] text-foreground/40">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function InfoField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/35">{label}</p>
      <p className="mt-1 truncate text-sm font-medium text-foreground/90">{value}</p>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-foreground/8 bg-black/25 px-3 py-3 text-center">
      <p className="text-xl font-black text-foreground">{value}</p>
      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/40">{label}</p>
    </div>
  );
}

export function AdminUserDetailPanel({ initialUser }: AdminUserDetailPanelProps) {
  const router = useRouter();
  const { applyAuthState } = useAuth();
  const [user, setUser] = useState(initialUser);
  const [cosplayers, setCosplayers] = useState<CosplayerOption[]>([]);
  const [notice, setNotice] = useState<PanelNotice | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    let active = true;

    void fetch("/api/admin/cosplayers", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok || !active) {
          return;
        }

        const payload = (await response.json()) as { cosplayers?: CosplayerOption[] };

        if (payload.cosplayers) {
          setCosplayers(payload.cosplayers);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const showNotice = useCallback((next: PanelNotice) => {
    setNotice(next);
  }, []);

  const presence = formatPresenceLabel({
    last_seen_at: user.last_seen_at,
    last_sign_out_at: user.last_sign_out_at,
    last_sign_in_at: user.last_sign_in_at
  });

  const slug = user.linked_cosplayer_slug?.trim() || null;
  const userProfileUrl = `/user/${user.id}`;
  const cosplayerProfileUrl = slug ? `/cosplayer/${slug}` : null;

  function mutateUser(patch: Partial<AdminUserDetail>) {
    setUser((current) => ({ ...current, ...patch }));
  }

  function handleStatus(status: UserAccountStatus) {
    startTransition(async () => {
      try {
        await updateAdminUserStatus(user.id, status);
        mutateUser({ status });
        showNotice({ tone: "success", message: `Status atualizado para ${statusLabels[status]}.` });
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao atualizar status."
        });
      }
    });
  }

  function handleDelete() {
    setDeleteDialogOpen(true);
  }

  function confirmDelete() {
    startTransition(async () => {
      try {
        await deleteUserAction(user.id);
        setDeleteDialogOpen(false);
        showNotice({ tone: "success", message: "Usuário excluído." });
        router.push("/admin/usuarios");
        router.refresh();
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao excluir usuário."
        });
      }
    });
  }

  function handleViewAs() {
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/view-as", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ userId: user.id })
        });
        const payload = (await response.json()) as {
          error?: string;
          profile?: Profile;
          realProfile?: Profile | null;
          viewAs?: { target: Profile; avatar: { src: string; cropX: number; cropY: number; zoom: number } | null } | null;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Não foi possível iniciar a visualização.");
        }

        if (payload.profile && payload.viewAs) {
          applyAuthState({
            profile: payload.profile,
            realProfile: payload.realProfile ?? null,
            viewAs: payload.viewAs
          });
        }

        router.push(userProfileUrl);
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao iniciar visualização."
        });
      }
    });
  }

  function scrollToEdit() {
    document.getElementById("edit-account")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const headerActionClass =
    "inline-flex h-9 items-center justify-center whitespace-nowrap rounded-xl px-4 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40";
  const neutralActionClass = `${headerActionClass} border border-foreground/10 bg-foreground/[0.04] text-foreground/80 hover:bg-foreground/[0.08]`;
  const primaryActionClass = `${headerActionClass} border border-accent/35 bg-accent/15 text-[var(--accent-bright)] hover:bg-accent/22`;
  const viewAsActionClass = `${headerActionClass} border border-warning/35 bg-warning/12 text-warning hover:bg-warning/20`;

  return (
    <div className="space-y-5">
      <Link
        href="/admin/usuarios"
        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.1em] text-foreground/40 transition hover:text-[var(--accent-bright)]"
      >
        ← Voltar para usuários
      </Link>

      {notice ? (
        <p
          className={`rounded-2xl border px-4 py-3 text-sm ${
            notice.tone === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-error/30 bg-error/10 text-error"
          }`}
        >
          {notice.message}
        </p>
      ) : null}

      <header className="rounded-3xl border border-foreground/10 bg-gradient-to-br from-foreground/[0.05] to-transparent p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <UserAvatar
              name={user.display_name ?? user.email}
              size="xl"
              image={user.avatar.image}
              className="shrink-0 ring-2 ring-foreground/10"
            />
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-2xl font-black uppercase tracking-[0.08em] text-foreground">
                {user.display_name ?? "Sem nome"}
              </h1>
              <p className="mt-1 truncate text-sm text-[var(--accent-bright)]">{slug ? `@${slug}` : user.email}</p>
              <p className="mt-1.5 truncate font-mono text-[11px] text-foreground/35" title={user.id}>
                ID: {user.id}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                    user.status === "active"
                      ? "bg-success/15 text-success"
                      : user.status === "blocked"
                        ? "bg-error/15 text-error"
                        : "bg-warning/15 text-warning"
                  }`}
                >
                  {statusLabels[user.status]}
                </span>
                <span className="rounded-full bg-foreground/8 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground/55">
                  {roleLabels[user.role]}
                </span>
                {presence.tone === "online" ? (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-success">
                    <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_8px_color-mix(in_srgb,var(--success)_80%,transparent)]" />
                    Online
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 xl:justify-end">
            <button type="button" onClick={scrollToEdit} className={neutralActionClass}>
              Editar usuário
            </button>
            <a href={userProfileUrl} target="_blank" rel="noopener noreferrer" className={primaryActionClass}>
              Ver perfil
            </a>
            {cosplayerProfileUrl ? (
              <a
                href={cosplayerProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={neutralActionClass}
              >
                Perfil cosplayer
              </a>
            ) : null}
            <button
              type="button"
              disabled={isPending || user.status !== "active"}
              onClick={handleViewAs}
              className={viewAsActionClass}
            >
              Ver como usuário
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        {sectionCard(
          "Identidade & conta",
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoField label="Nome" value={user.display_name ?? "—"} />
            <InfoField label="Email" value={user.email} />
            <InfoField label="Username" value={slug ? `@${slug}` : "—"} />
            <InfoField label="Slug" value={slug ?? "—"} />
            <InfoField label="Função" value={roleLabels[user.role]} />
            <InfoField label="Status" value={statusLabels[user.status]} />
            <InfoField label="Criado em" value={formatDate(user.created_at)} />
            <InfoField label="Último login" value={formatDate(user.last_sign_in_at)} />
            <InfoField label="Última atividade" value={presence.label} />
          </div>,
          "lg:col-span-2"
        )}

        {sectionCard(
          "Estatísticas",
          <div className="grid grid-cols-2 gap-3">
            <StatTile label="Favoritos" value={user.favorite_count} />
            <StatTile label="Projetos cosplay" value={user.cosplay_project_count} />
          </div>
        )}
      </div>

      {sectionCard(
        "Status da conta",
        <div className="flex flex-wrap gap-2">
          {user.status !== "active" ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleStatus("active")}
              className="inline-flex h-9 items-center rounded-xl bg-success/15 px-4 text-xs font-bold text-success transition hover:bg-success/22 disabled:opacity-40"
            >
              {user.status === "pending" ? "Aprovar usuário" : "Reativar usuário"}
            </button>
          ) : null}
          {user.status !== "blocked" ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleStatus("blocked")}
              className="inline-flex h-9 items-center rounded-xl border border-error/25 bg-error/10 px-4 text-xs font-bold text-error transition hover:bg-error/15 disabled:opacity-40"
            >
              Bloquear usuário
            </button>
          ) : null}
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex h-9 items-center rounded-xl border border-error/25 bg-error/10 px-4 text-xs font-bold text-error transition hover:bg-error/15 disabled:opacity-40"
          >
            Excluir usuário
          </button>
        </div>
      )}

      {user.recent_favorites.length
        ? sectionCard(
            "Favoritos recentes",
            <div className="grid gap-2 sm:grid-cols-2">
              {user.recent_favorites.map((favorite) => (
                <div key={favorite.id} className="rounded-xl border border-foreground/6 bg-black/20 px-3 py-2.5">
                  <p className="truncate text-sm text-foreground/85">
                    {favorite.photo_title} · {favorite.photo_cosplayer}
                  </p>
                  <p className="mt-0.5 text-[11px] text-foreground/35">
                    {new Date(favorite.created_at).toLocaleString("pt-BR")}
                  </p>
                </div>
              ))}
            </div>
          )
        : null}

      <div id="edit-account">
        <AdminUserAccountControls
          user={user}
          cosplayers={cosplayers}
          variant="embedded"
          onUpdated={(patch) => mutateUser(patch)}
          onNotice={(message, tone) => showNotice({ message, tone })}
        />
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Excluir usuário?"
        description={
          <>
            Você está prestes a excluir <span className="font-bold text-white">{user.display_name ?? user.email}</span>.
            Esta ação não pode ser desfeita.
          </>
        }
        confirmLabel="Sim, excluir"
        tone="danger"
        isPending={isPending}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
