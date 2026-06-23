"use client";

import { Settings2 } from "lucide-react";
import { MaintenanceDurationLabel } from "@/components/maintenance/MaintenanceDurationLabel";
import { MaintenanceStatusBadge } from "@/components/maintenance/MaintenanceStatusBadge";
import { MaintenanceToggle } from "@/components/maintenance/MaintenanceToggle";
import { useMaintenanceToggle } from "@/components/maintenance/useMaintenanceToggle";

type MaintenanceModePanelProps = {
  initialEnabled: boolean;
  initialEnabledAt: string | null;
};

export function MaintenanceModePanel({ initialEnabled, initialEnabledAt }: MaintenanceModePanelProps) {
  const { enabled, enabledAt, error, isPending, toggle } = useMaintenanceToggle(initialEnabled, initialEnabledAt);

  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <header className="flex items-start gap-4">
        <span className="maintenance-icon-wrap h-11 w-11 shrink-0 rounded-xl" aria-hidden>
          <Settings2 className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--maintenance-fg-subtle)]">Sistema</p>
          <h1 className="font-display text-2xl font-black tracking-[0.06em] text-[var(--maintenance-fg)] sm:text-3xl">Modo de Manutenção</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--maintenance-fg-muted)]">
            Controle a disponibilidade pública da plataforma. Visitantes são direcionados para a página de manutenção;
            administradores continuam com acesso completo.
          </p>
        </div>
      </header>

      <article
        className={`maintenance-surface-card rounded-2xl p-5 sm:p-6 ${
          enabled ? "maintenance-surface-card--active" : "maintenance-surface-card--inactive"
        }`}
        aria-labelledby="maintenance-mode-title"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <MaintenanceStatusBadge active={enabled} colored />
              <p id="maintenance-mode-title" className="text-sm font-medium text-[var(--maintenance-fg-strong)]">
                {enabled ? "Plataforma fechada ao público" : "Plataforma aberta ao público"}
              </p>
            </div>

            <MaintenanceDurationLabel enabled={enabled} enabledAt={enabledAt} />

            <p className="max-w-xl text-sm leading-relaxed text-[var(--maintenance-fg-muted)]">
              {enabled
                ? "Somente contas administrativas podem navegar. O acesso público via /login permanece bloqueado; use /admin para entrar."
                : "Visitantes podem navegar normalmente. Ative quando precisar realizar deploys ou manutenções críticas."}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <label className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--maintenance-fg-subtle)]">Disponibilidade</span>
              <MaintenanceToggle
                checked={enabled}
                onChange={toggle}
                disabled={isPending}
                colored
                ariaLabel={enabled ? "Desativar modo de manutenção" : "Ativar modo de manutenção"}
              />
            </label>
            <p className="text-[11px] text-[var(--maintenance-fg-faint)]">{isPending ? "Salvando..." : enabled ? "Manutenção ligada" : "Manutenção desligada"}</p>
          </div>
        </div>

        {error ? (
          <p
            className="mt-5 rounded-xl border border-[var(--maintenance-border)] bg-[var(--maintenance-badge-inactive-bg)] px-3 py-2 text-xs text-[var(--maintenance-fg-muted)]"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </article>
    </section>
  );
}
