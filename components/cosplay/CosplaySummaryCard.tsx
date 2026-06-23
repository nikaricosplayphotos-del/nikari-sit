"use client";

import type { ReactNode } from "react";
import { cosplayButtonClass } from "./cosplayUi";

type CosplaySummaryCardProps = {
  title: string;
  accent: string;
  children: ReactNode;
  actionLabel: string;
  onAction: () => void;
  progress?: number;
  progressLabel?: string;
};

export function CosplaySummaryCard({
  title,
  accent,
  children,
  actionLabel,
  onAction,
  progress,
  progressLabel
}: CosplaySummaryCardProps) {
  return (
    <article
      className="flex h-full flex-col rounded-xl border border-foreground/10 bg-black/15 p-4 sm:rounded-2xl"
      style={{ boxShadow: `inset 3px 0 0 0 ${accent}` }}
    >
      <h3 className="text-sm font-semibold" style={{ color: accent }}>
        {title}
      </h3>
      <div className="mt-3 flex-1 space-y-2 text-sm text-foreground/70">{children}</div>
      {typeof progress === "number" ? (
        <div className="mt-3">
          {progressLabel ? <p className="mb-1 text-xs text-foreground/45">{progressLabel}</p> : null}
          <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${progress}%`, backgroundColor: accent }} />
          </div>
        </div>
      ) : null}
      <button type="button" className={`${cosplayButtonClass} mt-4 w-full`} onClick={onAction}>
        {actionLabel}
      </button>
    </article>
  );
}
