"use client";

import { getPublicTagChipClass } from "@/lib/photos/tagColors";
import { formatVisibleTag } from "@/lib/photos/tags";
import type { TagStat } from "@/lib/types";
import "./admin-cosplayers.css";

type TagsOverviewProps = {
  tags: TagStat[];
  onTagClick?: (tag: string) => void;
};

function TagIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3.6 11.2 11 3.8a2 2 0 0 1 1.4-.6h5.2A2 2 0 0 1 19.6 5v5.2a2 2 0 0 1-.6 1.4l-7.4 7.4a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.6z" />
      <circle cx="15" cy="9" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CameraIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.7l1-1.6a1.2 1.2 0 0 1 1-.5h3.6a1.2 1.2 0 0 1 1 .5l1 1.6h1.7A1.5 1.5 0 0 1 19 8.5v8A1.5 1.5 0 0 1 17.5 18h-12A1.5 1.5 0 0 1 4 16.5z" />
      <circle cx="11.5" cy="12" r="3" />
    </svg>
  );
}

export function TagsOverview({ tags, onTagClick }: TagsOverviewProps) {
  const maxCount = tags[0]?.count ?? 1;
  const totalUses = tags.reduce((sum, item) => sum + item.count, 0);

  if (!tags.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-12 text-center">
        <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-white/35">
          <TagIcon className="h-5 w-5" />
        </span>
        <p className="font-display text-sm font-black uppercase tracking-[0.16em] text-white/45">Nenhuma tag cadastrada</p>
        <p className="mt-2 text-xs text-white/32">As tags aparecerão aqui conforme forem adicionadas às fotos.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ff6600]/30 bg-[#ff6600]/10 text-[#ff9a3d]"
          >
            <TagIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/55">
              {tags.length} tag{tags.length === 1 ? "" : "s"} ativa{tags.length === 1 ? "" : "s"}
            </p>
            <p className="mt-0.5 text-xs text-white/40">Ranqueadas por número de fotos.</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/55 sm:self-auto">
          <CameraIcon className="h-3.5 w-3.5 text-white/40" />
          {totalUses} usos no total
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
        {tags.map((item, index) => {
          const width = Math.max(6, Math.round((item.count / maxCount) * 100));
          const rank = index + 1;
          const isTop = rank <= 3;

          return (
            <li key={item.tag}>
              <button
                type="button"
                onClick={() => onTagClick?.(item.tag)}
                className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#121214] px-3.5 py-3 text-left transition hover:border-[#ff6600]/30 hover:bg-white/[0.03]"
              >
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-black tabular-nums ${
                    isTop
                      ? "border border-[#ff6600]/35 bg-[#ff6600]/12 text-[#ff9a3d]"
                      : "border border-white/10 bg-white/[0.03] text-white/40"
                  }`}
                >
                  {rank}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate">
                      <span className={getPublicTagChipClass(item.tag, 0)}>{formatVisibleTag(item.tag)}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs tabular-nums text-white/50">
                      <CameraIcon className="h-3.5 w-3.5 text-white/30" />
                      {item.count}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                    <div className="cosp-tagbar" style={{ width: `${width}%` }} />
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
