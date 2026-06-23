"use client";

import { useState } from "react";
import { UPLOAD_HISTORY_MAX_ITEMS } from "@/lib/admin/uploadHistoryStorage";

export type UploadStatus = "Publicado" | "Processando" | "Enviando" | "Na fila" | "Erro";

export type UploadHistoryItem = {
  id: string;
  name: string;
  size: string;
  status: UploadStatus;
  progress?: number;
  previewUrl?: string;
  albumName?: string;
  file?: File;
  eventId?: string;
  isGroupPhoto?: boolean;
  photoId?: string;
  photoUrl?: string;
  fileSizeBytes?: number;
  error?: string;
  startedAt?: number;
  processingStartedAt?: number;
  completedAt?: number;
  uploadTier?: "acelerado" | "lento";
};

function StatusBadge({ status }: { status: UploadStatus }) {
  const styles = {
    Publicado: "bg-success/14 text-success border-success/18",
    Processando: "bg-warning/14 text-warning border-warning/18",
    Enviando: "bg-info/14 text-info border-info/18",
    "Na fila": "bg-foreground/10 text-foreground/48 border-foreground/12",
    Erro: "bg-error/14 text-error border-error/18"
  };

  return <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${styles[status]}`}>{status}</span>;
}

function UploadHistoryItemRow({ item }: { item: UploadHistoryItem }) {
  const [previewFailed, setPreviewFailed] = useState(false);
  const showPreview = item.previewUrl && !previewFailed;

  return (
    <div className="rounded-2xl bg-transparent px-1 py-2">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-foreground/10 bg-foreground/[0.035]">
          {showPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.previewUrl}
              alt=""
              className="h-full w-full object-cover"
              onError={() => setPreviewFailed(true)}
            />
          ) : (
            <span className="text-xs font-black text-foreground/30">IMG</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-foreground">{item.name}</p>
          <p className="mt-1 text-xs text-foreground/40">
            {item.size}
            {item.albumName ? <span className="text-foreground/25"> · {item.albumName}</span> : null}
          </p>
          {item.error ? <p className="mt-1 text-xs text-error/70">{item.error}</p> : null}
        </div>

        <div className="shrink-0">
          <StatusBadge status={item.status} />
        </div>
      </div>
    </div>
  );
}

export function UploadHistory({ items }: { items: UploadHistoryItem[] }) {
  const visibleItems = items.slice(0, UPLOAD_HISTORY_MAX_ITEMS);

  return (
    <section className="rounded-[1.7rem] border border-foreground/10 bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xs font-black uppercase tracking-[0.18em] text-foreground">Histórico de uploads</h2>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/30">
          {visibleItems.length}/{UPLOAD_HISTORY_MAX_ITEMS}
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {!visibleItems.length ? (
          <div className="rounded-2xl border border-dashed border-foreground/10 bg-foreground/[0.015] px-5 py-10 text-center">
            <p className="font-display text-sm font-black uppercase tracking-[0.16em] text-foreground/40">Nenhum upload registrado</p>
            <p className="mt-2 text-xs text-foreground/30">Envios em andamento e concluídos ficam aqui, mesmo ao trocar de página no admin.</p>
          </div>
        ) : null}

        {visibleItems.map((item) => (
          <UploadHistoryItemRow key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
