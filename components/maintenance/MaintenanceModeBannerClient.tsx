"use client";

import { Shield } from "lucide-react";
import { MaintenanceDurationLabel } from "@/components/maintenance/MaintenanceDurationLabel";
import { MaintenanceStatusBadge } from "@/components/maintenance/MaintenanceStatusBadge";
import { useMaintenanceToggle } from "@/components/maintenance/useMaintenanceToggle";

type MaintenanceModeBannerClientProps = {
  initialEnabledAt: string | null;
};

export function MaintenanceModeBannerClient({ initialEnabledAt }: MaintenanceModeBannerClientProps) {
  const { enabledAt, isPending, disable } = useMaintenanceToggle(true, initialEnabledAt);

  return (
    <div
      className="maintenance-banner sticky top-0 z-[60] px-3 py-2.5 sm:px-4"
      role="region"
      aria-label="Modo de manutenção ativo"
    >
      <div className="section-shell flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="maintenance-icon-wrap mt-0.5 h-8 w-8 shrink-0 rounded-lg" aria-hidden>
            <Shield className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <MaintenanceStatusBadge active className="shrink-0" />
              <p className="text-sm font-medium text-[var(--maintenance-fg)]">Modo de manutenção ativo</p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--maintenance-fg-muted)]">
              Apenas administradores podem acessar a plataforma neste momento.
            </p>
            <MaintenanceDurationLabel enabled enabledAt={enabledAt} className="mt-1 !text-[11px]" />
          </div>
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={disable}
          className="maintenance-action-button shrink-0 rounded-lg px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em]"
        >
          {isPending ? "Salvando..." : "Desativar"}
        </button>
      </div>
    </div>
  );
}
