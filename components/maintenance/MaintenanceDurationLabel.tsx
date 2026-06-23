"use client";

import { useEffect, useState } from "react";
import { formatMaintenanceDuration, formatMaintenanceStartedAt } from "@/lib/maintenance/format";

type MaintenanceDurationLabelProps = {
  enabledAt: string | null;
  enabled: boolean;
  className?: string;
};

export function MaintenanceDurationLabel({ enabledAt, enabled, className = "" }: MaintenanceDurationLabelProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled || !enabledAt) return;

    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, [enabled, enabledAt]);

  if (!enabled || !enabledAt) {
    return null;
  }

  const startedAt = formatMaintenanceStartedAt(enabledAt);
  const duration = formatMaintenanceDuration(enabledAt, now);

  if (!startedAt || !duration) {
    return null;
  }

  return (
    <p className={`text-xs leading-relaxed text-[var(--maintenance-fg-muted)] ${className}`}>
      Iniciado em <span className="text-[var(--maintenance-fg-strong)]">{startedAt}</span>
      <span className="mx-1.5 text-[var(--maintenance-divider)]" aria-hidden>
        ·
      </span>
      Ativo há <span className="text-[var(--maintenance-fg-strong)]">{duration}</span>
    </p>
  );
}
