"use client";

import { memo, useMemo } from "react";
import {
  COSPLAY_PROJECT_OBJECTIVE_META,
  COSPLAY_PROJECT_TYPE_META,
  getProjectDisplayName,
  resolveProjectObjective,
  resolveProjectStatus,
  resolveProjectType
} from "@/lib/cosplay/projectIdentity";
import { COSPLAY_PROJECT_STATUS_META } from "@/lib/cosplay/constants";
import { COSPLAY_PROGRESS_HELP } from "@/lib/cosplay/cosplayHelpContent";
import { getConstructionMetricsFromBundle } from "@/lib/cosplay/projectCardMetrics";
import type { DashboardInsights } from "@/lib/cosplay/projectDashboard";
import { getHeaderLastActivity, isActionableNextStep } from "@/lib/cosplay/projectHeaderOverview";
import { getFirstReferenceCoverUrl } from "@/lib/cosplay/referenceCover";
import {
  getPhaseIndex,
  getProductionPhaseLabel,
  PRODUCTION_PHASE_STATUSES
} from "@/lib/cosplay/projectDashboard";
import type { ProgressBreakdown } from "@/lib/cosplay/projectProgressModules";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";
import { SettingsIcon } from "@/components/admin/AdminIcons";
import { ConstructionMetricIcon, ReferenceMetricIcon } from "../ConstructionMetricIcon";
import { CosplayHelpTip } from "../CosplayHelpTip";
import { useAnimatedNumber, useProgressPulse } from "./useCosplayMotion";
import { cosplayActionButtonClass, cosplaySettingsButtonClass } from "../cosplayUi";

type CosplayCinematicHeroProps = {
  bundle: CosplayProjectBundle;
  basePath: string;
  breakdown: ProgressBreakdown;
  insights: DashboardInsights;
  onOpenSettings: () => void;
};

function HeaderMetrics({ bundle }: { bundle: CosplayProjectBundle }) {
  const constructionMetrics = useMemo(() => getConstructionMetricsFromBundle(bundle), [bundle]);
  const referenceCount = bundle.references.length;
  const hasMetrics = constructionMetrics.length > 0 || referenceCount > 0;

  if (!hasMetrics) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5" data-tour="hero-metrics">
      {constructionMetrics.map((metric) => (
        <span
          key={metric.id}
          className="inline-flex items-center gap-1 text-[11px] tabular-nums text-foreground/50"
        >
          <ConstructionMetricIcon id={metric.id} />
          <span>
            {metric.done}/{metric.total}
          </span>
        </span>
      ))}
      {referenceCount > 0 ? (
        <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-foreground/50">
          <ReferenceMetricIcon />
          <span>{referenceCount}</span>
        </span>
      ) : null}
    </div>
  );
}

function HeaderAside({
  insights,
  lastActivity
}: {
  insights: DashboardInsights;
  lastActivity: ReturnType<typeof getHeaderLastActivity>;
}) {
  const showNext = isActionableNextStep(insights.nextAction);

  if (!showNext && !lastActivity) {
    return null;
  }

  return (
    <aside className="mt-4 space-y-3 rounded-xl border border-foreground/8 bg-foreground/[0.03] px-3.5 py-3 lg:mt-0 lg:min-w-[12.5rem]" data-tour="hero-aside">
      {showNext ? (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/38">Próxima ação</p>
          <p className="mt-1 text-sm leading-snug text-foreground/78">{insights.nextAction.title}</p>
        </div>
      ) : null}
      {lastActivity ? (
        <div className={showNext ? "border-t border-foreground/8 pt-3" : ""}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/38">Última atividade</p>
          <p className="mt-1 text-sm leading-snug text-foreground/70">{lastActivity.detail}</p>
          <p className="mt-0.5 text-[11px] text-foreground/40">{lastActivity.relative}</p>
        </div>
      ) : null}
    </aside>
  );
}

function PhaseStepper({ currentStatus }: { currentStatus: string }) {
  const resolvedStatus = resolveProjectStatus(currentStatus);
  const currentIndex = getPhaseIndex(resolvedStatus);
  const isFinalized = resolvedStatus === "finalizado";

  return (
    <div className="mt-6 overflow-x-auto pb-1" data-tour="hero-status">
      <div className="flex min-w-max items-center gap-0">
        {PRODUCTION_PHASE_STATUSES.map((phase, index) => {
          const done = isFinalized || index < currentIndex;
          const current = !isFinalized && index === currentIndex;
          const label = getProductionPhaseLabel(phase);
          const phaseMeta = COSPLAY_PROJECT_STATUS_META[phase];

          return (
            <div key={phase} className="flex items-center">
              <div className="flex flex-col items-center gap-2 px-2 sm:px-3">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all duration-500 ${
                    current
                      ? phaseMeta.stepCurrentClass
                      : done
                        ? "border-success/50 bg-success/15 text-success"
                        : "border-foreground/12 bg-foreground/5 text-foreground/35"
                  }`}
                >
                  {done ? "✓" : current ? "◉" : "○"}
                </div>
                <span
                  className={`max-w-[5.5rem] text-center text-[10px] font-medium leading-tight sm:max-w-none sm:text-[11px] ${
                    current ? phaseMeta.stepLabelClass : done ? "text-success/80" : "text-foreground/35"
                  }`}
                >
                  {label}
                </span>
              </div>
              {index < PRODUCTION_PHASE_STATUSES.length - 1 ? (
                <div
                  className={`mb-5 h-0.5 w-6 sm:w-10 ${done ? "bg-success/45" : "bg-foreground/10"}`}
                  aria-hidden
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProgressTooltip({ breakdown }: { breakdown: ProgressBreakdown }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-full z-30 mt-3 w-72 -translate-x-1/2 rounded-xl border border-[#ffb7d5]/25 bg-[#120812]/95 p-3 opacity-0 shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-md transition-opacity duration-200 group-hover/progress:opacity-100">
      <p className="text-xs font-semibold text-[#ffb7d5]">Progresso atual: {breakdown.total}%</p>
      <p className="mt-2 text-[10px] uppercase tracking-wide text-foreground/40">Calculado por</p>
      <ul className="mt-2 space-y-1.5">
        {breakdown.contributions.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2 text-xs text-foreground/70">
            <span className="truncate">{item.label}</span>
            <span className="shrink-0 tabular-nums text-[#ffb7d5]">→ {item.weight}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const CosplayCinematicHero = memo(function CosplayCinematicHero({
  bundle,
  basePath,
  breakdown,
  insights,
  onOpenSettings
}: CosplayCinematicHeroProps) {
  const { project } = bundle;
  const lastActivity = useMemo(() => getHeaderLastActivity(bundle), [bundle]);
  const objective = resolveProjectObjective(project.project_objective);
  const objectiveMeta = COSPLAY_PROJECT_OBJECTIVE_META[objective];
  const projectType = resolveProjectType(project.project_type);
  const typeMeta = COSPLAY_PROJECT_TYPE_META[projectType];
  const displayName = getProjectDisplayName(project);
  const phaseLabel = getProductionPhaseLabel(project.status);
  const statusMeta = COSPLAY_PROJECT_STATUS_META[resolveProjectStatus(project.status)];
  const animatedProgress = useAnimatedNumber(breakdown.total);
  const pulsing = useProgressPulse(breakdown.total);

  const coverUrl =
    project.cover_image_url ??
    getFirstReferenceCoverUrl(bundle.references) ??
    bundle.visualComparisons.find((item) => item.original_image_url)?.original_image_url ??
    null;

  return (
    <section className="relative overflow-hidden rounded-[1.35rem] border border-foreground/10" data-tour="hero">
      {coverUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverUrl} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover blur-sm" aria-hidden />
        </>
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1a0f18_0%,#0d0810_100%)]" aria-hidden />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,12,0.35)_0%,rgba(8,8,12,0.65)_55%,rgba(8,8,12,0.82)_100%)]" aria-hidden />

      <div className="relative px-4 py-5 max-sm:px-4 max-sm:py-5 sm:px-7 sm:py-8">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.14em] ${typeMeta.badgeClass}`}>
              {typeMeta.label}
            </span>
            <span className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.14em] ${objectiveMeta.badgeClass}`}>
              {objectiveMeta.label}
            </span>
            <span className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.14em] backdrop-blur-sm ${statusMeta.badgeClass}`}>
              {phaseLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={cosplaySettingsButtonClass}
              aria-label="Configurações"
              onClick={onOpenSettings}
            >
              <SettingsIcon className="h-3.5 w-3.5" />
            </button>
            <a href={basePath} className={`${cosplayActionButtonClass} !px-3 !py-1.5 text-xs`}>
              Voltar
            </a>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-6">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-foreground max-sm:leading-tight sm:text-3xl lg:text-4xl lg:text-[2.75rem] lg:leading-tight">
              {displayName}
            </h1>
            {project.source_media ? (
              <p className="mt-1.5 text-base text-foreground/55 sm:text-lg">{project.source_media}</p>
            ) : null}
            <HeaderMetrics bundle={bundle} />
          </div>
          <HeaderAside insights={insights} lastActivity={lastActivity} />
        </div>

        <PhaseStepper currentStatus={project.status} />

        <div className="mt-5" data-tour="progress">
          <div className="mb-2 flex items-end justify-between gap-3">
            <div className="flex items-start gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffb7d5]/75">
                    Evolução do cosplay
                  </p>
                  <CosplayHelpTip
                    title={COSPLAY_PROGRESS_HELP.title}
                    variant="spirit-blossom"
                    trigger="both"
                  >
                    <p>{COSPLAY_PROGRESS_HELP.body}</p>
                  </CosplayHelpTip>
                </div>
                <p className="mt-0.5 text-xs text-foreground/40">Progresso calculado pelas ações do projeto</p>
              </div>
            </div>
            <div className="group/progress relative">
              <p
                className={`text-3xl font-bold tabular-nums tracking-tight transition-all duration-500 sm:text-4xl ${
                  pulsing ? "text-[#ffd6e7] drop-shadow-[0_0_18px_rgba(255,183,213,0.55)]" : "text-[#ffb7d5]"
                }`}
              >
                {animatedProgress}%
              </p>
              <ProgressTooltip breakdown={breakdown} />
            </div>
          </div>

          <div className="relative h-3 overflow-hidden rounded-full bg-foreground/8 shadow-inner">
            <div
              className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#ffb7d5] via-[#f472b6] to-[#c084fc] transition-[width] duration-700 ease-out ${
                pulsing ? "shadow-[0_0_28px_rgba(255,183,213,0.55)]" : ""
              }`}
              style={{ width: `${Math.min(Math.max(breakdown.total, 0), 100)}%` }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)] opacity-60" aria-hidden />
          </div>
        </div>

      </div>
    </section>
  );
});
