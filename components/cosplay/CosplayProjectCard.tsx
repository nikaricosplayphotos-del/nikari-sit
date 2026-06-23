"use client";

import { memo } from "react";
import Link from "next/link";
import { COSPLAY_PROJECT_STATUS_LABELS, COSPLAY_PROJECT_STATUS_META } from "@/lib/cosplay/constants";
import {
  COSPLAY_PROJECT_OBJECTIVE_META,
  COSPLAY_PROJECT_TYPE_META,
  getProjectDisplayName,
  resolveProjectObjective,
  resolveProjectStatus,
  resolveProjectType
} from "@/lib/cosplay/projectIdentity";
import type { CosplayProjectListItem } from "@/lib/cosplay/types";
import { TrashIcon } from "@/components/admin/AdminIcons";
import { ConstructionMetricIcon } from "./ConstructionMetricIcon";

type CosplayProjectCardProps = {
  project: CosplayProjectListItem;
  href: string;
  onDelete: () => void;
  deleting?: boolean;
};

const STATUS_DOT_CLASS = {
  planejamento: COSPLAY_PROJECT_STATUS_META.planejamento.dotClass,
  iniciado: COSPLAY_PROJECT_STATUS_META.iniciado.dotClass,
  finalizado: COSPLAY_PROJECT_STATUS_META.finalizado.dotClass
} as const;

function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-foreground/45">Progresso</span>
        <span className="font-medium tabular-nums text-foreground/75">{clamped}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-foreground/8">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#ffb7d5] to-[#f472b6] transition-[width] duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function ConstructionMetrics({ metrics }: { metrics: CosplayProjectListItem["constructionMetrics"] }) {
  if (metrics.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {metrics.map((metric) => (
        <span
          key={metric.id}
          className="inline-flex items-center gap-1 text-[11px] tabular-nums text-foreground/50"
          title={`${metric.done}/${metric.total}`}
        >
          <ConstructionMetricIcon id={metric.id} />
          <span>
            {metric.done}/{metric.total}
          </span>
        </span>
      ))}
    </div>
  );
}

function ProjectStatus({ status }: { status: string }) {
  const resolved = resolveProjectStatus(status);

  return (
    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-foreground/55">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT_CLASS[resolved]}`} aria-hidden />
      <span>{COSPLAY_PROJECT_STATUS_LABELS[resolved]}</span>
    </p>
  );
}

export const CosplayProjectCard = memo(function CosplayProjectCard({ project, href, onDelete, deleting }: CosplayProjectCardProps) {
  const projectType = resolveProjectType(project.project_type);
  const objective = resolveProjectObjective(project.project_objective);
  const typeMeta = COSPLAY_PROJECT_TYPE_META[projectType];
  const objectiveMeta = COSPLAY_PROJECT_OBJECTIVE_META[objective];
  const displayName = getProjectDisplayName(project);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-foreground/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.04)_0%,rgba(0,0,0,0.22)_100%)] p-4 transition hover:border-[#ffb7d5]/25 hover:bg-foreground/[0.03] sm:p-5">
      <button
        type="button"
        className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-foreground/25 opacity-0 transition hover:bg-error/10 hover:text-error group-hover:opacity-100 max-sm:opacity-100 max-sm:min-h-10 max-sm:min-w-10 disabled:opacity-40"
        aria-label={`Excluir projeto ${displayName}`}
        title="Excluir projeto"
        disabled={deleting}
        onClick={(event) => {
          event.preventDefault();
          onDelete();
        }}
      >
        <TrashIcon className="h-3.5 w-3.5" />
      </button>

      <Link href={href} className="block pr-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${typeMeta.badgeClass}`}>
            {typeMeta.label}
          </span>
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${objectiveMeta.badgeClass}`}>
            {objectiveMeta.label}
          </span>
        </div>

        <h3 className="text-xl font-semibold tracking-tight text-foreground">{displayName}</h3>
        <p className="mt-1 text-sm text-foreground/50">{project.source_media?.trim() || "Mídia não informada"}</p>

        <div className="mt-4">
          <ProgressBar value={project.progress} />
        </div>

        <ConstructionMetrics metrics={project.constructionMetrics} />
        <ProjectStatus status={project.status} />
      </Link>
    </article>
  );
});
