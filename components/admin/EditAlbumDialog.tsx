"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Event } from "@/lib/types";
import { updateEventDetailsAction } from "@/services/adminActions";

type EditAlbumDialogProps = {
  album: Event | null;
  onClose: () => void;
  onUpdated?: (album: Event) => void;
};

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

export function EditAlbumDialog({ album, onClose, onUpdated }: EditAlbumDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState("");

  useEffect(() => {
    if (!album) {
      return;
    }

    setName(album.name);
    setEventDate(toDateInputValue(album.event_date));
    setError("");
  }, [album]);

  if (!album) {
    return null;
  }

  const selectedAlbum = album;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const updated = await updateEventDetailsAction(selectedAlbum.id, {
          name,
          eventDate: eventDate || null
        });
        onUpdated?.(updated);
        onClose();
        router.refresh();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível salvar o álbum.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-2 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Fechar edição do álbum"
        onClick={onClose}
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
      />

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-[400px] overflow-hidden rounded-t-2xl border border-foreground/10 bg-surface-elevated p-4 shadow-[0_30px_90px_rgba(0,0,0,0.58)] sm:rounded-[1.75rem] sm:p-5"
      >
        <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
        <p className="text-[9px] font-black uppercase tracking-[0.24em] text-accent sm:text-[10px]">Configurações</p>
        <h2 className="mt-2 font-display text-lg font-black uppercase tracking-[0.1em] text-foreground sm:text-xl">Editar álbum</h2>
        <p className="mt-1.5 text-xs text-foreground/45 sm:text-sm">Altere o nome e a data exibidos no painel e na vitrine.</p>

        <div className="mt-4 space-y-3 sm:mt-5">
          <label className="block text-xs font-semibold text-foreground/70 sm:text-sm">
            Nome do álbum
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-foreground/10 bg-black/45 px-3 text-sm text-foreground placeholder:text-foreground/25 sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
            />
          </label>

          <label className="block text-xs font-semibold text-foreground/70 sm:text-sm">
            Data do álbum
            <input
              type="date"
              value={eventDate}
              onChange={(event) => setEventDate(event.target.value)}
              className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-foreground/10 bg-black/45 px-3 text-sm text-foreground sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
            />
          </label>
        </div>

        {error ? (
          <p className="mt-3 rounded-xl border border-error/20 bg-error/10 px-3 py-2.5 text-xs text-error sm:mt-4 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm">
            {error}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-full border border-foreground/10 bg-foreground/[0.03] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-foreground/62 transition hover:border-foreground/25 hover:text-foreground disabled:opacity-45"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="neon-button rounded-full px-5 py-3 text-xs disabled:opacity-45"
          >
            {isPending ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}
