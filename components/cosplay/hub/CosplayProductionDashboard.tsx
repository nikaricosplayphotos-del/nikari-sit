"use client";

import { useMemo } from "react";
import { buildGroupedProjectActivities, type GroupedActivity } from "@/lib/cosplay/projectActivity";
import { getDashboardInsights, type DashboardInsights } from "@/lib/cosplay/projectDashboard";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";
import { CosplayProductivityTip } from "../CosplayProductivityTip";
import { formatCurrency, cosplayWorkspaceSurfaceClass, type CosplayConstructionSectionId, type CosplayWorkspaceTabId } from "../cosplayUi";

type CosplayProductionDashboardProps = {
  bundle: CosplayProjectBundle;
  insights: DashboardInsights;
  onNavigate: (
    tab: CosplayWorkspaceTabId,
    options?: { constructionSection?: CosplayConstructionSectionId }
  ) => void;
};

function HubCard({
  title,
  children,
  onClick,
  className = "",
  dataTour
}: {
  title: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  dataTour?: string;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      data-tour={dataTour}
      className={`rounded-2xl border border-foreground/8 bg-[linear-gradient(160deg,rgba(255,255,255,0.04)_0%,rgba(0,0,0,0.28)_100%)] p-4 text-left shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#ffb7d5]/22 hover:shadow-[0_16px_48px_rgba(255,183,213,0.08)] max-sm:p-3 max-sm:hover:translate-y-0 ${className}`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/38">{title}</p>
      <div className="mt-3">{children}</div>
    </Tag>
  );
}

const ACTIVITY_ICONS: Record<string, string> = {
  referencia: "🖼",
  comparacao: "⚖",
  material: "🧱",
  tecido: "🧵",
  stl: "🖨",
  compra: "🛒",
  nota: "📝",
  competicao: "🏆",
  projeto: "✨",
  tarefa: "📋"
};

function ActivityTimeline({
  groups,
  onNavigate
}: {
  groups: GroupedActivity[];
  onNavigate: CosplayProductionDashboardProps["onNavigate"];
}) {
  if (!groups.length) {
    return <p className="text-sm text-foreground/45">Nenhuma atividade registrada ainda.</p>;
  }

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/35">{group.label}</p>
          <ul className="space-y-2">
            {group.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(item.tab as CosplayWorkspaceTabId, {
                      constructionSection: item.constructionSection as CosplayConstructionSectionId | undefined
                    })
                  }
                  className="group flex w-full items-center gap-3 rounded-xl border border-transparent bg-foreground/[0.03] px-3 py-2.5 text-left transition hover:border-[#ffb7d5]/20 hover:bg-[#ffb7d5]/5"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base"
                    style={{ backgroundColor: `${item.color}18`, color: item.color }}
                  >
                    {ACTIVITY_ICONS[item.kind] ?? "•"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground/85 group-hover:text-[#ffd6e7]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-foreground/42">{item.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function CosplayProductionDashboard({ bundle, insights, onNavigate }: CosplayProductionDashboardProps) {
  const timeline = useMemo(() => buildGroupedProjectActivities(bundle, 20), [bundle]);
  const { nextAction, construction, references, budget, status } = insights;

  return (
    <div className="space-y-5">
      <CosplayProductivityTip />

      <section className="grid gap-3 lg:grid-cols-12" data-tour="dashboard-grid">
        <HubCard
          title="Próxima ação"
          className="lg:col-span-4"
          dataTour="next-action"
          onClick={() =>
            onNavigate(nextAction.tab, {
              constructionSection: nextAction.constructionSection
            })
          }
        >
          <p className="text-lg font-semibold text-foreground">{nextAction.title}</p>
          <p className="mt-1 text-sm text-foreground/45">{nextAction.subtitle}</p>
          {status.staleMessage ? <p className="mt-3 text-xs text-warning/70">{status.staleMessage}</p> : null}
          <span className="mt-4 inline-flex rounded-lg border border-[#ffb7d5]/35 bg-[#ffb7d5]/10 px-3 py-1.5 text-xs font-medium text-[#ffb7d5]">
            Continuar projeto →
          </span>
        </HubCard>

        <HubCard title="Construção" className="lg:col-span-4" onClick={() => onNavigate("construcao", { constructionSection: "materiais" })}>
          <p className="text-sm text-foreground/55">Materiais</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{construction.total}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-success/10 px-2 py-1.5 text-success/85">{construction.purchased} comprados</div>
            <div className="rounded-lg bg-warning/10 px-2 py-1.5 text-warning/85">{construction.pending} pendentes</div>
          </div>
        </HubCard>

        <HubCard title="Referências" className="lg:col-span-4" onClick={() => onNavigate("referencias")}>
          <p className="text-2xl font-bold tabular-nums text-foreground">{references.total}</p>
          <p className="text-sm text-foreground/45">referências no projeto</p>
          <ul className="mt-3 space-y-1 text-xs text-foreground/55">
            {references.byCategory.length === 0 ? (
              <li>Nenhuma categoria com itens</li>
            ) : (
              references.byCategory.map((item) => (
                <li key={item.name} className="flex justify-between gap-2">
                  <span>{item.name}</span>
                  <span className="tabular-nums text-[#ffb7d5]/80">{item.count}</span>
                </li>
              ))
            )}
          </ul>
        </HubCard>


        <HubCard title="Orçamento" className="lg:col-span-4" onClick={() => onNavigate("construcao", { constructionSection: "compras" })}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-foreground/45">Gasto</p>
              <p className="text-xl font-bold tabular-nums text-foreground">{formatCurrency(budget.spent)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-foreground/45">Planejado</p>
              <p className="text-sm tabular-nums text-foreground/70">{formatCurrency(budget.planned)}</p>
            </div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ffb7d5] to-[#f472b6]"
              style={{ width: `${Math.round(budget.usedRatio * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-foreground/35">{Math.round(budget.usedRatio * 100)}% do planejado utilizado</p>
        </HubCard>

        <HubCard title="Status do projeto" className="lg:col-span-4">
          <p className="text-lg font-semibold text-foreground">{status.phaseLabel}</p>
          <p className="mt-2 text-sm text-foreground/45">Última atividade {status.lastUpdatedLabel}</p>
        </HubCard>
      </section>

      <section className={`${cosplayWorkspaceSurfaceClass} !rounded-[1.25rem]`} data-tour="timeline">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/40">Timeline</h2>
        <div className="mt-4">
          <ActivityTimeline groups={timeline} onNavigate={onNavigate} />
        </div>
      </section>
    </div>
  );
}
