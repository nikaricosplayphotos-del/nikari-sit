type MaintenanceStatusBadgeProps = {

  active: boolean;

  colored?: boolean;

  className?: string;

};



export function MaintenanceStatusBadge({ active, colored = false, className = "" }: MaintenanceStatusBadgeProps) {

  const toneClass = colored

    ? active

      ? "maintenance-status-badge--maintenance"

      : "maintenance-status-badge--operational"

    : active

      ? "maintenance-status-badge--active"

      : "maintenance-status-badge--inactive";



  const dotClass = colored

    ? active

      ? "maintenance-status-dot--maintenance"

      : "maintenance-status-dot--operational"

    : active

      ? "maintenance-status-dot--active"

      : "maintenance-status-dot--inactive";



  const label = colored ? (active ? "Manutenção" : "Ativo") : active ? "Ativo" : "Inativo";



  return (

    <span

      className={`maintenance-status-badge inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] ${toneClass} ${className}`}

      aria-live="polite"

    >

      <span aria-hidden className={`h-2 w-2 rounded-full ${dotClass}`} />

      {label}

    </span>

  );

}

