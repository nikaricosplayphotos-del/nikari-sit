"use client";

import type { AlbumStatusFilter, AlbumViewMode } from "@/lib/gallery/albumCollection";

type AlbumCollectionToolbarProps = {
  statusFilter: AlbumStatusFilter;
  viewMode: AlbumViewMode;
  onStatusFilterChange: (filter: AlbumStatusFilter) => void;
  onViewModeChange: (mode: AlbumViewMode) => void;
  className?: string;
};

const STATUS_OPTIONS: { value: AlbumStatusFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "published", label: "Publicados" },
  { value: "coming_soon", label: "Futuros" }
];

function GridIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <rect x="3" y="3" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="10" y="3" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="17" y="3" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="3" y="10" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="10" y="10" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="17" y="10" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="3" y="17" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="10" y="17" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
      <rect x="17" y="17" width="5" height="5" rx="1" opacity={active ? 1 : 0.72} />
    </svg>
  );
}

function ListIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <circle cx="5" cy="6" r="1.35" fill="currentColor" opacity={active ? 1 : 0.72} />
      <circle cx="5" cy="12" r="1.35" fill="currentColor" opacity={active ? 1 : 0.72} />
      <circle cx="5" cy="18" r="1.35" fill="currentColor" opacity={active ? 1 : 0.72} />
      <path
        d="M9 6h11M9 12h11M9 18h11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity={active ? 1 : 0.72}
      />
    </svg>
  );
}

export function AlbumCollectionToolbar({
  statusFilter,
  viewMode,
  onStatusFilterChange,
  onViewModeChange,
  className = ""
}: AlbumCollectionToolbarProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2 sm:gap-3 ${className}`}>
      <div
        className="inline-flex rounded-2xl border border-foreground/10 bg-surface/95 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.22)]"
        role="tablist"
        aria-label="Filtrar álbuns"
      >
        {STATUS_OPTIONS.map((option) => {
          const active = statusFilter === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusFilterChange(option.value)}
              className={`rounded-xl px-3 py-2 font-display text-[10px] font-black uppercase tracking-[0.14em] transition sm:px-4 sm:text-[11px] sm:tracking-[0.16em] ${
                active
                  ? "bg-accent text-accent-ink shadow-[0_8px_22px_var(--accent-shadow)]"
                  : "text-foreground/42 hover:text-foreground/68"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div
        className="inline-flex rounded-2xl border border-foreground/10 bg-surface/95 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.22)]"
        role="group"
        aria-label="Modo de visualização"
      >
        <button
          type="button"
          aria-pressed={viewMode === "grid"}
          aria-label="Grade"
          onClick={() => onViewModeChange("grid")}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition sm:h-10 sm:w-10 ${
            viewMode === "grid" ? "bg-accent/18 text-accent" : "text-foreground/42 hover:text-foreground/68"
          }`}
        >
          <GridIcon active={viewMode === "grid"} />
        </button>
        <button
          type="button"
          aria-pressed={viewMode === "list"}
          aria-label="Lista"
          onClick={() => onViewModeChange("list")}
          className={`flex h-9 w-9 items-center justify-center rounded-xl transition sm:h-10 sm:w-10 ${
            viewMode === "list" ? "bg-accent/18 text-accent" : "text-foreground/42 hover:text-foreground/68"
          }`}
        >
          <ListIcon active={viewMode === "list"} />
        </button>
      </div>
    </div>
  );
}
