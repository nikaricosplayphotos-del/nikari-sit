type AdminDashboardHeroProps = {
  photoCount: number;
  eventCount: number;
  ensaioCount: number;
  catalogedPercent: number;
};

export function AdminDashboardHero({
  photoCount,
  eventCount,
  ensaioCount,
  catalogedPercent
}: AdminDashboardHeroProps) {
  return (
    <header className="admin-dashboard-hero mb-6 sm:mb-8">
      <div className="admin-dashboard-hero__mesh" aria-hidden />
      <div className="relative z-[1] flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[color-mix(in_srgb,var(--accent-bright)_80%,transparent)]">Painel NIKARI</p>
          <h1 className="mt-2 font-display text-2xl font-black uppercase tracking-[0.1em] text-foreground sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground/50">
            Visão geral do acervo, tráfego do site, armazenamento e ferramentas de manutenção em um só lugar.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
          <div className="admin-dashboard-hero__pill admin-dashboard-hero__pill--brand">
            <dt className="text-[10px] uppercase tracking-[0.12em] text-foreground/40">Acervo</dt>
            <dd className="mt-1 font-display text-lg font-black text-foreground">{photoCount.toLocaleString("pt-BR")}</dd>
          </div>
          <div className="admin-dashboard-hero__pill admin-dashboard-hero__pill--sky">
            <dt className="text-[10px] uppercase tracking-[0.12em] text-foreground/40">Eventos</dt>
            <dd className="mt-1 font-display text-lg font-black text-foreground">{eventCount.toLocaleString("pt-BR")}</dd>
          </div>
          <div className="admin-dashboard-hero__pill admin-dashboard-hero__pill--violet">
            <dt className="text-[10px] uppercase tracking-[0.12em] text-foreground/40">Ensaios</dt>
            <dd className="mt-1 font-display text-lg font-black text-foreground">{ensaioCount.toLocaleString("pt-BR")}</dd>
          </div>
          <div className="admin-dashboard-hero__pill admin-dashboard-hero__pill--emerald">
            <dt className="text-[10px] uppercase tracking-[0.12em] text-foreground/40">Catalogadas</dt>
            <dd className="mt-1 font-display text-lg font-black text-success">{catalogedPercent}%</dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
