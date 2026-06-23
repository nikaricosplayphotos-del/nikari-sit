"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { VitrineAcervoPicker } from "@/components/admin/VitrineAcervoPicker";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { resolveVitrineIncluded, sortVitrinePhotos, VITRINE_MAX_PHOTOS, clampVitrineOrder } from "@/lib/photos/vitrine";
import { removePhotoFromVitrineAction, updateVitrinePhotoAction } from "@/services/adminActions";
import type { Photo } from "@/lib/types";

const ACTION_BTN =
  "inline-flex min-h-10 items-center justify-center rounded-xl border border-white/10 px-3 text-xs text-white/65 transition hover:border-[#ff6600]/35 disabled:cursor-not-allowed disabled:opacity-35";

function albumLabel(photo: Photo) {
  if (photo.events?.name) {
    return photo.events.name;
  }

  return photo.event_id ? "Álbum" : "Sem álbum";
}

function swapVitrineOrder(
  photos: Photo[],
  index: number,
  direction: "up" | "down",
  updatePhoto: (
    photoId: string,
    update: { vitrine_pinned?: boolean; vitrine_order?: number | null; vitrine_hidden?: boolean; vitrine_included?: boolean }
  ) => void
) {
  const photo = photos[index];
  const neighborIndex = direction === "up" ? index - 1 : index + 1;
  const neighbor = photos[neighborIndex];

  if (!photo || !neighbor) {
    return;
  }

  const currentOrder = photo.vitrine_order ?? index + 1;
  const neighborOrder = neighbor.vitrine_order ?? (direction === "up" ? index : index + 2);

  updatePhoto(photo.id, { vitrine_order: neighborOrder });
  updatePhoto(neighbor.id, { vitrine_order: currentOrder });
}

export function VitrineAdminPanel({ initialPhotos }: { initialPhotos: Photo[] }) {
  const [photos, setPhotos] = useState(() => sortVitrinePhotos(initialPhotos));
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const vitrineFull = photos.filter((photo) => resolveVitrineIncluded(photo)).length >= VITRINE_MAX_PHOTOS;

  const includedIds = useMemo(() => new Set(photos.map((photo) => photo.id)), [photos]);

  function patchPhoto(id: string, patch: Partial<Photo>) {
    setPhotos((current) => sortVitrinePhotos(current.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo))));
  }

  function handlePhotoAdded(photo: Photo) {
    setPhotos((current) => sortVitrinePhotos([...current, photo]));
  }

  function removePhoto(photoId: string) {
    startTransition(async () => {
      await removePhotoFromVitrineAction(photoId);
      setPhotos((current) => current.filter((photo) => photo.id !== photoId));
    });
  }

  function updatePhoto(
    photoId: string,
    update: {
      vitrine_pinned?: boolean;
      vitrine_order?: number | null;
      vitrine_hidden?: boolean;
      vitrine_included?: boolean;
    }
  ) {
    startTransition(async () => {
      await updateVitrinePhotoAction(photoId, {
        vitrine_pinned: update.vitrine_pinned,
        vitrine_order: update.vitrine_order,
        vitrine_hidden: update.vitrine_hidden
      });
      patchPhoto(photoId, update);
    });
  }

  function commitVitrineOrder(photoId: string, rawValue: string) {
    const trimmed = rawValue.trim();
    const nextOrder = trimmed ? clampVitrineOrder(Number(trimmed)) : null;

    setOrderDrafts((current) => {
      const next = { ...current };
      delete next[photoId];
      return next;
    });

    updatePhoto(photoId, { vitrine_order: nextOrder });
  }

  return (
    <div className="space-y-8">
      <VitrineAcervoPicker
        includedIds={includedIds}
        onPhotoAdded={handlePhotoAdded}
        vitrineFull={vitrineFull}
      />

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-sm font-black uppercase tracking-[0.14em] text-white">Na vitrine agora</h2>
          <p className="mt-2 text-sm text-white/45">
            <span className="sm:hidden">
              {photos.filter((photo) => resolveVitrineIncluded(photo)).length} de {VITRINE_MAX_PHOTOS} na home. Use
              ordem 1–{VITRINE_MAX_PHOTOS} ou as setas para mover.
            </span>
            <span className="hidden sm:inline">
              {photos.filter((photo) => resolveVitrineIncluded(photo)).length} de {VITRINE_MAX_PHOTOS} foto
              {photos.filter((photo) => resolveVitrineIncluded(photo)).length === 1 ? "" : "s"} na home. Use{" "}
              <span className="text-white/60">Adicionar à vitrine</span> no acervo para incluir;{" "}
              <span className="text-white/60">Fixar no topo</span> só muda a ordem de destaque. Ordem manual:{" "}
              <span className="text-white/60">1 a {VITRINE_MAX_PHOTOS}</span> (menor aparece primeiro).
            </span>
          </p>
        </div>

        {!photos.length ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#121212] px-6 py-10">
            <p className="text-sm leading-relaxed text-white/45">
              Nenhuma foto selecionada ainda. Use o acervo acima para incluir fotos completas na home.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {photos.map((photo, index) => {
              const cosplayer = normalizeCosplayerInput(photo.cosplayer) || "Sem cosplayer";

              return (
                <article
                  key={photo.id}
                  className={`rounded-2xl border bg-[#121212] p-3 sm:p-4 ${
                    photo.vitrine_hidden ? "border-white/5 opacity-55" : "border-white/10"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex min-w-0 items-start gap-3 sm:min-w-0 sm:flex-1">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-black tabular-nums text-white/50 sm:h-10 sm:w-10 sm:text-xs"
                        aria-hidden
                      >
                        {index + 1}
                      </span>

                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white/5 sm:h-20 sm:w-20">
                        <Image
                          src={photo.preview_url ?? photo.url}
                          alt={cosplayer}
                          fill
                          sizes="(max-width: 640px) 64px, 80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 pt-0.5">
                        <p className="truncate font-semibold text-white">{cosplayer}</p>
                        <p className="mt-0.5 truncate text-xs text-white/35">{albumLabel(photo)}</p>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] sm:text-xs">
                          <p className="font-semibold text-sky-400">
                            {photo.views} {photo.views === 1 ? "view" : "views"}
                          </p>
                          <p className="font-semibold text-[#ff9a3d]">
                            {photo.downloads} {photo.downloads === 1 ? "download" : "downloads"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
                      <label className="col-span-1 flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 px-3 text-[11px] text-white/65 sm:text-xs">
                        <input
                          type="checkbox"
                          checked={photo.vitrine_pinned}
                          disabled={isPending}
                          onChange={(event) =>
                            updatePhoto(photo.id, {
                              vitrine_pinned: event.target.checked,
                              ...(event.target.checked ? { vitrine_included: true, vitrine_hidden: false } : {})
                            })
                          }
                          className="shrink-0"
                        />
                        <span className="truncate">Fixar no topo</span>
                      </label>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => updatePhoto(photo.id, { vitrine_hidden: !photo.vitrine_hidden })}
                        className={`${ACTION_BTN} col-span-1 w-full`}
                      >
                        {photo.vitrine_hidden ? "Mostrar" : "Ocultar"}
                      </button>

                      <div className="col-span-2 flex items-center gap-2 rounded-xl border border-white/10 bg-black/25 p-2 sm:col-span-auto sm:border-0 sm:bg-transparent sm:p-0">
                        <span className="shrink-0 text-[11px] font-semibold text-white/45 sm:text-xs sm:text-white/65">Ordem</span>
                        <input
                          type="number"
                          min={1}
                          max={VITRINE_MAX_PHOTOS}
                          inputMode="numeric"
                          value={orderDrafts[photo.id] ?? photo.vitrine_order?.toString() ?? ""}
                          disabled={isPending}
                          onChange={(event) => {
                            const value = event.target.value;
                            setOrderDrafts((current) => ({ ...current, [photo.id]: value }));
                          }}
                          onBlur={(event) => commitVitrineOrder(photo.id, event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.currentTarget.blur();
                            }
                          }}
                          className="min-h-10 w-14 rounded-lg border border-white/10 bg-black/30 px-2 text-center text-sm text-white sm:w-16 sm:px-2 sm:text-left"
                          aria-label={`Ordem de ${cosplayer} (1 a ${VITRINE_MAX_PHOTOS})`}
                        />
                        <div className="ml-auto flex gap-1 sm:ml-0">
                          <button
                            type="button"
                            disabled={isPending || index === 0}
                            onClick={() => swapVitrineOrder(photos, index, "up", updatePhoto)}
                            className={`${ACTION_BTN} h-10 w-10 px-0`}
                            aria-label={`Subir ${cosplayer}`}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={isPending || index >= photos.length - 1}
                            onClick={() => swapVitrineOrder(photos, index, "down", updatePhoto)}
                            className={`${ACTION_BTN} h-10 w-10 px-0`}
                            aria-label={`Descer ${cosplayer}`}
                          >
                            ↓
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => removePhoto(photo.id)}
                        className="col-span-2 rounded-xl border border-red-500/25 px-3 py-2.5 text-xs text-red-300 transition hover:border-red-400/45 sm:col-span-auto sm:min-h-10"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
