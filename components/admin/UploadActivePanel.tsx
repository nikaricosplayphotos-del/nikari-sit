"use client";

import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import { estimateQueueRemainingMs, formatEtaDuration } from "@/lib/admin/uploadEta";

type UploadActivePanelProps = {
  queue: UploadHistoryItem[];
  avgBytesPerMs: number;
};

export function UploadActivePanel({ queue, avgBytesPerMs }: UploadActivePanelProps) {
  if (!queue.length) {
    return null;
  }

  const uploading = queue.filter((item) => item.status === "Enviando");
  const waitingCount = queue.filter((item) => item.status === "Na fila").length;
  const fastItem = uploading.find((item) => item.uploadTier === "acelerado") ?? uploading[0] ?? queue[0];
  const slowCount = uploading.filter((item) => item.uploadTier === "lento").length;
  const showProgress = fastItem.status === "Enviando";
  const remainingMs = estimateQueueRemainingMs(queue, avgBytesPerMs);
  const remainingCount = queue.filter((item) => item.status === "Enviando" || item.status === "Na fila").length;
  const etaLabel = formatEtaDuration(remainingMs ?? 0);

  return (
    <div className="relative mt-5 overflow-hidden rounded-2xl border border-accent/20 bg-accent/5 px-4 py-4 text-left sm:px-5">
      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />

      <div className="flex items-start gap-3 sm:gap-4">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-foreground/10 bg-black/40">
          {fastItem.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fastItem.previewUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[10px] font-black uppercase text-foreground/30">IMG</div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">{fastItem.name}</p>
              <p className="mt-1 text-xs text-foreground/45">
                {showProgress
                  ? fastItem.uploadTier === "lento"
                    ? "Publicando em segundo plano..."
                    : "Publicando com prioridade..."
                  : "Preparando envio..."}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              {etaLabel ? (
                <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[var(--accent-bright)]">
                  {etaLabel} restantes
                </span>
              ) : null}
              {waitingCount > 0 ? (
                <span className="rounded-full border border-foreground/10 bg-black/35 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-foreground/55">
                  {waitingCount} na fila
                </span>
              ) : null}
              {slowCount > 0 ? (
                <span className="rounded-full border border-foreground/10 bg-black/25 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-foreground/38">
                  {slowCount} em segundo plano
                </span>
              ) : null}
            </div>
          </div>

          {showProgress ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-accent shadow-[0_0_18px_color-mix(in_srgb,var(--accent)_50%,transparent)] transition-[width] duration-500"
                style={{ width: `${fastItem.progress ?? 0}%` }}
              />
            </div>
          ) : null}

          {queue.length > 0 ? (
            <p className="mt-2 text-[11px] text-foreground/32">
              {uploading.length > 0 ? `${uploading.length} enviando agora · ` : ""}
              {remainingCount} restantes na fila
              {!etaLabel ? " · calculando tempo restante..." : ""}
              {" · "}pode adicionar mais fotos a qualquer momento
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
