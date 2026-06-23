"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { deleteUserAction } from "@/services/authActions";
import { updateAdminUserStatus } from "@/lib/admin/updateAdminUserStatus";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatPresenceLabel } from "@/lib/auth/userPresence";
import type { AdminUserRow, UserAccountStatus } from "@/lib/types";

type AdminUsersPanelProps = {
  initialUsers: AdminUserRow[];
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

export function AdminUsersPanel({ initialUsers }: AdminUsersPanelProps) {
  const [repairEmail, setRepairEmail] = useState("");
  const [users, setUsers] = useState(initialUsers);
  const [notice, setNotice] = useState<PanelNotice | null>(null);
  const [pendingDeleteUserId, setPendingDeleteUserId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  useEffect(() => {
    let active = true;

    async function refreshUsers() {
      try {
        const response = await fetch("/api/admin/users", { cache: "no-store" });

        if (!response.ok || !active) {
          return;
        }

        const payload = (await response.json()) as { users?: AdminUserRow[] };

        if (payload.users) {
          setUsers(payload.users);
        }
      } catch {
        // Mantém lista atual em caso de falha temporária.
      }
    }

    const timer = window.setInterval(() => {
      void refreshUsers();
    }, 30_000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const showNotice = useCallback((next: PanelNotice) => {
    setNotice(next);
  }, []);

  function handleStatus(userId: string, status: UserAccountStatus) {
    startTransition(async () => {
      try {
        await updateAdminUserStatus(userId, status);
        setUsers((current) => current.map((user) => (user.id === userId ? { ...user, status } : user)));
        showNotice({ tone: "success", message: `Status atualizado para ${statusLabels[status]}.` });
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao atualizar status."
        });
      }
    });
  }

  function handleDelete(userId: string) {
    setPendingDeleteUserId(userId);
  }

  function confirmDeleteUser() {
    if (!pendingDeleteUserId) {
      return;
    }

    const userId = pendingDeleteUserId;

    startTransition(async () => {
      try {
        await deleteUserAction(userId);
        setUsers((current) => current.filter((user) => user.id !== userId));
        setPendingDeleteUserId(null);
        showNotice({ tone: "success", message: "Usuário excluído." });
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao excluir usuário."
        });
      }
    });
  }

  function handleSyncAccounts() {
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/users", { method: "POST" });
        const payload = (await response.json()) as { synced?: number; users?: AdminUserRow[]; error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? "Não foi possível sincronizar contas.");
        }

        if (payload.users) {
          setUsers(payload.users);
        }

        showNotice({
          tone: "success",
          message:
            payload.synced && payload.synced > 0
              ? `${payload.synced} conta(s) sincronizada(s) do login para o painel.`
              : "Nenhuma conta órfã encontrada. Lista atualizada."
        });
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao sincronizar contas."
        });
      }
    });
  }

  function handleRepairEmail() {
    const email = repairEmail.trim();

    if (!email) {
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const payload = (await response.json()) as {
          result?: { repaired: boolean; reason: string };
          users?: AdminUserRow[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Não foi possível reparar a conta.");
        }

        if (payload.users) {
          setUsers(payload.users);
        }

        if (payload.result?.repaired) {
          const repairMessage =
            payload.result.reason === "fixed_role"
              ? `Conta ${email} corrigida (estava como admin por engano).`
              : payload.result.reason === "created_profile"
                ? `Conta ${email} criada no painel a partir do login.`
                : `Conta ${email} reparada e liberada para aprovação.`;

          showNotice({ tone: "success", message: repairMessage });
        } else if (payload.result?.reason === "already_synced") {
          showNotice({ tone: "success", message: `Conta ${email} já estava sincronizada.` });
        } else {
          showNotice({
            tone: "error",
            message: `Não foi possível reparar ${email}. Motivo: ${payload.result?.reason ?? "desconhecido"}.`
          });
        }
      } catch (error) {
        showNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "Erro ao reparar conta."
        });
      }
    });
  }

  return (
    <div className="space-y-6">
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

      <section className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-black uppercase tracking-[0.12em] text-foreground">Usuários</h2>
            <p className="mt-1 text-sm text-foreground/45">
              Gerencie contas, aprovações e acessos da comunidade.
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={handleSyncAccounts}
            className="rounded-xl border border-accent/35 bg-accent/15 px-4 py-2 text-xs font-bold text-[var(--accent-bright)]"
          >
            Sincronizar contas
          </button>
        </div>

        <details className="mt-4 rounded-2xl border border-foreground/8 bg-black/20 p-3">
          <summary className="cursor-pointer list-none text-xs font-bold uppercase tracking-[0.12em] text-foreground/45 marker:content-none [&::-webkit-details-marker]:hidden">
            Ferramentas de reparo
          </summary>
          <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-foreground/8 pt-3">
            <label className="min-w-[14rem] flex-1 text-xs text-foreground/45">
              Email com login preso
              <input
                type="email"
                value={repairEmail}
                onChange={(event) => setRepairEmail(event.target.value)}
                placeholder="sayuri@gmail.com"
                className="mt-1 w-full rounded-xl border border-foreground/10 bg-foreground/[0.04] px-3 py-2 text-sm text-foreground"
              />
            </label>
            <button
              type="button"
              disabled={isPending || !repairEmail.trim()}
              onClick={handleRepairEmail}
              className="rounded-xl bg-foreground/10 px-4 py-2 text-xs font-bold text-foreground/80"
            >
              Reparar
            </button>
          </div>
        </details>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-[11px] uppercase tracking-[0.14em] text-foreground/40">
                <th className="px-3 py-3">Usuário</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Atividade</th>
                <th className="px-3 py-3">Favoritos</th>
                <th className="px-3 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const presence = formatPresenceLabel({
                  last_seen_at: user.last_seen_at,
                  last_sign_out_at: user.last_sign_out_at,
                  last_sign_in_at: user.last_sign_in_at
                });

                return (
                  <tr key={user.id} className="border-b border-foreground/5 align-middle">
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-foreground">{user.display_name ?? "Sem nome"}</p>
                      <p className="text-xs text-foreground/40">{user.email}</p>
                      {user.linked_cosplayer_slug ? (
                        <p className="mt-0.5 text-[11px] text-[var(--accent-bright)]">@{user.linked_cosplayer_slug}</p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3.5">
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
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                            presence.tone === "online"
                              ? "bg-success shadow-[0_0_8px_color-mix(in_srgb,var(--success)_80%,transparent)]"
                              : "bg-foreground/25"
                          }`}
                          aria-hidden
                        />
                        <span
                          className={`text-xs ${
                            presence.tone === "online" ? "font-semibold text-success" : "text-foreground/45"
                          }`}
                        >
                          {presence.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-foreground/60">{user.favorite_count}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/admin/usuarios/${user.id}`}
                          className="rounded-xl bg-accent/15 px-3 py-1.5 text-xs font-bold text-[var(--accent-bright)] transition hover:bg-accent/22"
                        >
                          Gerenciar
                        </Link>
                        {user.status !== "active" ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatus(user.id, "active")}
                            className="rounded-xl bg-success/15 px-3 py-1.5 text-xs font-bold text-success"
                          >
                            Aprovar
                          </button>
                        ) : null}
                        {user.status === "blocked" ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatus(user.id, "active")}
                            className="rounded-xl bg-foreground/10 px-3 py-1.5 text-xs font-bold text-foreground/75"
                          >
                            Reativar
                          </button>
                        ) : null}
                        {user.status !== "blocked" ? (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatus(user.id, "blocked")}
                            className="rounded-xl bg-error/10 px-3 py-1.5 text-xs font-bold text-error/90"
                          >
                            Bloquear
                          </button>
                        ) : null}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(user.id)}
                          className="rounded-xl bg-foreground/5 px-3 py-1.5 text-xs font-bold text-foreground/40 hover:text-error"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!users.length ? <p className="mt-4 text-sm text-foreground/40">Nenhum usuário cadastrado ainda.</p> : null}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteUserId)}
        title="Excluir usuário?"
        description="Esta ação remove a conta permanentemente e não pode ser desfeita."
        confirmLabel="Sim, excluir"
        tone="danger"
        isPending={isPending}
        onClose={() => setPendingDeleteUserId(null)}
        onConfirm={confirmDeleteUser}
      />
    </div>
  );
}
