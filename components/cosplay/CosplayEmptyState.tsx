"use client";

import { cosplayButtonClass, cosplayWorkspaceSurfaceClass } from "./cosplayUi";

type CosplayEmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
};

export function CosplayEmptyState({ title, description, actionLabel, onAction, icon = "✦" }: CosplayEmptyStateProps) {
  return (
    <div className={`${cosplayWorkspaceSurfaceClass} flex flex-col items-center border-dashed px-6 py-10 text-center`}>
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffb7d5]/10 text-lg text-[#ffb7d5]/80">
        {icon}
      </span>
      <h3 className="mt-4 text-sm font-semibold text-foreground/85">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/45">{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className={`${cosplayButtonClass} mt-5`} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
