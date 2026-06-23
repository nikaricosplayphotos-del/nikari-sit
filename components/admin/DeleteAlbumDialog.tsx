"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Event } from "@/lib/types";
import { deleteEventAction } from "@/services/adminActions";

type DeleteAlbumDialogProps = {
  album: Event | null;
  onClose: () => void;
  onDeleted?: () => void;
};

export function DeleteAlbumDialog({ album, onClose, onDeleted }: DeleteAlbumDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!album) {
    return null;
  }

  const selectedAlbum = album;

  function confirmDelete() {
    startTransition(async () => {
      await deleteEventAction(selectedAlbum.id);
      onClose();
      onDeleted?.();
      router.refresh();
    });
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Cancelar exclusão"
        onClick={onClose}
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-foreground/10 bg-surface-elevated p-6 shadow-[0_30px_90px_rgba(0,0,0,0.58)]">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-error/40 to-transparent" />
        <p className="text-[10px] font-black uppercase tracking-[0.28em] text-error/70">Confirmar exclusão</p>
        <h2 className="mt-3 font-display text-2xl font-black uppercase tracking-[0.12em] text-foreground">Excluir álbum?</h2>
        <p className="mt-4 text-sm leading-6 text-foreground/55">
          Você está prestes a excluir <span className="font-bold text-foreground">{album.name}</span>. As fotos vinculadas ficarão
          sem álbum, mas não serão apagadas do storage.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-full border border-foreground/10 bg-foreground/[0.03] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-foreground/62 transition hover:border-foreground/25 hover:text-foreground disabled:opacity-45"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={isPending}
            className="rounded-full border border-error/30 bg-error/18 px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-error transition hover:border-error/60 hover:bg-error/25 disabled:opacity-45"
          >
            {isPending ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}
