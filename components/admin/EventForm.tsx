"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEventAction, uploadCoverImageAction } from "@/services/adminActions";
import type { EventStatus, EventType } from "@/lib/types";

type EventFormProps = {
  onCreated?: () => void;
  defaultType?: EventType;
  lockType?: boolean;
};

function getTypeLabel(type: EventType) {
  return type === "ensaios" ? "Ensaio" : "Evento";
}

const MAX_COVER_SIZE_BYTES = 50 * 1024 * 1024;

function formatMaxCoverSize() {
  return "50 MB";
}

function getUploadErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Não foi possível criar o álbum.";

  if (message === "Unexpected end of form") {
    return `Falha ao enviar a capa. Reinicie o servidor de desenvolvimento e confira se o arquivo tem no máximo ${formatMaxCoverSize()}.`;
  }

  return message;
}

export function EventForm({ onCreated, defaultType = "eventos", lockType = false }: EventFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const type = String(formData.get("type") ?? defaultType);
    const status = String(formData.get("status") ?? "published");
    const eventDate = String(formData.get("eventDate") ?? "");
    const cover = formData.get("cover");

    if (!name) {
      setError("Informe um nome para o álbum.");
      return;
    }

    if (cover instanceof File && cover.size > MAX_COVER_SIZE_BYTES) {
      setError(`A capa excede o limite de ${formatMaxCoverSize()}. Escolha uma imagem menor.`);
      return;
    }

    startTransition(async () => {
      try {
        let coverImage = "";

        if (cover instanceof File && cover.size > 0) {
          const coverFormData = new FormData();
          coverFormData.set("file", cover);
          const uploaded = await uploadCoverImageAction(coverFormData);
          coverImage = uploaded.url;
        }

        await createEventAction({
          name,
          type: type as EventType,
          status: status as EventStatus,
          eventDate,
          coverImage: coverImage || undefined
        });

        formRef.current?.reset();
        router.refresh();
        onCreated?.();
      } catch (caughtError) {
        setError(getUploadErrorMessage(caughtError));
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="glass-panel relative overflow-hidden rounded-2xl p-4 sm:rounded-[1.75rem] sm:p-5">
      <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-[#ff6600]/15 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-orange-200/35 to-transparent" />

      <div className="relative">
        <p className="text-[9px] font-black uppercase tracking-[0.24em] text-[#ff6600] sm:text-[10px] sm:tracking-[0.28em]">Coleção</p>
        <h2 className="mt-1.5 font-display text-lg font-black uppercase tracking-[0.12em] text-white sm:text-xl">Novo álbum</h2>
        <p className="mt-2 text-xs leading-5 text-white/42 sm:text-sm sm:leading-6">
          Defina capa, data e disponibilidade antes de publicar em {getTypeLabel(defaultType).toLowerCase()}.
        </p>
      </div>

      <div className="relative mt-4 space-y-3 sm:mt-5">
        <label className="block text-xs font-semibold text-white/70 sm:text-sm">
          Nome do álbum
          <input
            name="name"
            required
            placeholder="Ex: Anime Friends 2026"
            className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-black/45 px-3 text-sm text-white placeholder:text-white/25 sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
          />
        </label>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {lockType ? (
            <label className="block text-xs font-semibold text-white/70 sm:text-sm">
              Tipo
              <input type="hidden" name="type" value={defaultType} />
              <div className="mt-1.5 flex h-10 items-center rounded-xl border border-white/10 bg-black/45 px-3 text-sm text-white sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4">
                {getTypeLabel(defaultType)}
              </div>
            </label>
          ) : (
            <label className="block text-xs font-semibold text-white/70 sm:text-sm">
              Tipo
              <select
                name="type"
                required
                defaultValue={defaultType}
                className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-black/45 px-3 text-sm text-white sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
              >
                <option value="eventos">Eventos</option>
                <option value="ensaios">Ensaio</option>
              </select>
            </label>
          )}

          <label className="block text-xs font-semibold text-white/70 sm:text-sm">
            Status
            <select
              name="status"
              required
              className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-black/45 px-3 text-sm text-white sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
            >
              <option value="published">Publicado</option>
              <option value="coming_soon">Em breve</option>
            </select>
          </label>
        </div>

        <label className="block text-xs font-semibold text-white/70 sm:text-sm">
          Data do álbum
          <input
            type="date"
            name="eventDate"
            className="orange-focus mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-black/45 px-3 text-sm text-white sm:mt-2 sm:h-11 sm:rounded-2xl sm:px-4"
          />
        </label>

        <label className="block text-xs font-semibold text-white/70 sm:text-sm">
          Capa
          <input
            type="file"
            name="cover"
            accept="image/*"
            className="orange-focus mt-1.5 w-full rounded-xl border border-dashed border-white/10 bg-black/45 px-3 py-2.5 text-xs text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-[#ff6600] file:px-3 file:py-1.5 file:text-[10px] file:font-black file:uppercase file:tracking-[0.1em] file:text-black sm:mt-2 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm sm:file:px-4 sm:file:py-2 sm:file:text-xs sm:file:tracking-[0.12em]"
          />
          <span className="mt-1.5 block text-[10px] text-white/30 sm:mt-2 sm:text-xs">Opcional · máximo {formatMaxCoverSize()}</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="neon-button relative mt-4 w-full rounded-full px-5 py-3 text-xs disabled:opacity-50 sm:mt-5 sm:py-3.5 sm:text-sm"
      >
        {isPending ? "CRIANDO..." : "CRIAR ÁLBUM"}
      </button>

      {error ? (
        <p className="mt-3 rounded-xl border border-red-300/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-100 sm:mt-4 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm">
          {error}
        </p>
      ) : null}
    </form>
  );
}
