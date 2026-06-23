"use client";

import { memo, useCallback, useRef, useState, useTransition } from "react";
import type { UploadHistoryItem } from "@/components/admin/UploadHistory";
import { UploadActivePanel } from "@/components/admin/UploadActivePanel";
import { UploadHistory } from "@/components/admin/UploadHistory";
import { UploadIcon } from "@/components/admin/AdminIcons";
import { UploadDestinationModal, type UploadDestination } from "@/components/admin/UploadDestinationModal";
import { enqueueUploadBatch } from "@/lib/admin/enqueueUploadBatch";
import { useUploadQueueContext } from "@/hooks/UploadQueueContext";
import type { Event } from "@/lib/types";

function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${Math.round(size / (1024 * 1024))} MB`;
}

const MemoizedUploadHistory = memo(UploadHistory);

export function UploadArea({ events }: { events: Event[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingFilesRef = useRef<File[] | null>(null);
  const { queue, setQueue, appendToHistory, avgBytesPerMs, displayItems, isHistoryReady } = useUploadQueueContext();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[] | null>(null);
  const [, startTransition] = useTransition();

  pendingFilesRef.current = pendingFiles;

  function resetFileInput() {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function openDestinationModal(files: FileList | File[]) {
    setError("");

    const imageFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));

    if (!imageFiles.length) {
      setError("Selecione apenas arquivos de imagem.");
      return;
    }

    startTransition(() => {
      setPendingFiles(imageFiles);
    });
  }

  const closeDestinationModal = useCallback(() => {
    setPendingFiles(null);
    resetFileInput();
  }, []);

  const confirmDestination = useCallback(
    (destination: UploadDestination) => {
      const files = pendingFilesRef.current;

      if (!files?.length) {
        return;
      }

      let duplicateErrors: UploadHistoryItem[] = [];

      setQueue((current) => {
        const result = enqueueUploadBatch({
          currentQueue: current,
          files,
          albumName: destination.albumName,
          eventId: destination.eventId,
          isGroupPhoto: destination.isGroupPhoto,
          formatFileSize
        });

        duplicateErrors = result.duplicateErrors;
        return result.queue;
      });

      duplicateErrors.forEach((item) => appendToHistory(item));

      setPendingFiles(null);
      resetFileInput();
    },
    [appendToHistory, setQueue]
  );

  return (
    <div className="space-y-5">
      <section
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          openDestinationModal(event.dataTransfer.files);
        }}
        className={`relative overflow-hidden rounded-[1.7rem] border border-dashed px-6 py-12 text-center transition sm:px-10 ${
          isDragging
            ? "border-accent bg-accent/10 shadow-[0_0_34px_color-mix(in_srgb,var(--accent)_14%,transparent)]"
            : "border-foreground/10 bg-surface"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
        <div className="pointer-events-none absolute left-1/2 top-8 h-32 w-32 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_16%,transparent)]">
          <UploadIcon className="h-6 w-6" />
        </div>
        <h2 className="relative mt-5 font-display text-lg font-black uppercase tracking-[0.14em] text-foreground">Arraste fotos aqui</h2>
        <p className="relative mt-2 text-sm text-foreground/40">
          Escolha o destino após selecionar. Você pode adicionar mais fotos enquanto outras ainda estão enviando.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="neon-button relative mt-6 rounded-xl px-7 py-4 text-xs"
        >
          Selecionar arquivos
        </button>

        <UploadActivePanel queue={queue} avgBytesPerMs={avgBytesPerMs} />

        {error ? <p className="relative mt-4 text-sm font-semibold text-error">{error}</p> : null}
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) {
              openDestinationModal(event.target.files);
            }
          }}
        />
      </section>

      {isHistoryReady ? (
        <MemoizedUploadHistory items={displayItems} />
      ) : (
        <div className="rounded-[1.7rem] border border-foreground/10 bg-surface p-5">
          <p className="text-sm text-foreground/35">Carregando histórico de uploads...</p>
        </div>
      )}

      {pendingFiles ? (
        <UploadDestinationModal
          events={events}
          pendingFiles={pendingFiles}
          onConfirm={confirmDestination}
          onClose={closeDestinationModal}
        />
      ) : null}
    </div>
  );
}
