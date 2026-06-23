"use client";

import { memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import { AlbumIcon, CalendarIcon, UploadIcon } from "@/components/admin/AdminIcons";
import { createImagePreview, revokeImagePreview } from "@/lib/admin/createImagePreview";
import { formatAlbumDate } from "@/lib/events/albumCover";
import type { Event } from "@/lib/types";

type DestinationKind = "eventos" | "ensaios" | "vitrine";

export type UploadDestination = {
  kind: DestinationKind;
  eventId?: string;
  albumName: string;
  isGroupPhoto?: boolean;
};

type UploadDestinationModalProps = {
  events: Event[];
  pendingFiles: File[];
  onConfirm: (destination: UploadDestination) => void;
  onClose: () => void;
};

const PREVIEW_COUNT = 4;

const destinationOptions: {
  kind: DestinationKind;
  label: string;
  description: string;
  icon: typeof AlbumIcon;
}[] = [
  {
    kind: "eventos",
    label: "Eventos",
    description: "Enviar para um álbum de evento",
    icon: AlbumIcon
  },
  {
    kind: "ensaios",
    label: "Ensaios",
    description: "Enviar para um álbum de ensaio",
    icon: CalendarIcon
  },
  {
    kind: "vitrine",
    label: "Vitrine",
    description: "Destaque na home pública",
    icon: UploadIcon
  }
];

function getDestinationLabel(kind: DestinationKind, albumId: string, events: Event[]) {
  if (kind === "vitrine") {
    return "Vitrine";
  }

  const album = events.find((event) => event.id === albumId);
  const prefix = kind === "eventos" ? "Eventos" : "Ensaios";
  return album ? `${prefix} · ${album.name} · ${formatAlbumDate(album)}` : prefix;
}

function UploadDestinationModalComponent({ events, pendingFiles, onConfirm, onClose }: UploadDestinationModalProps) {
  const [destinationKind, setDestinationKind] = useState<DestinationKind>("vitrine");
  const [selectedAlbumId, setSelectedAlbumId] = useState("");
  const [albumSearch, setAlbumSearch] = useState("");
  const [modalError, setModalError] = useState("");
  const [isGroupPhoto, setIsGroupPhoto] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [previewsLoading, setPreviewsLoading] = useState(true);

  const deferredAlbumSearch = useDeferredValue(albumSearch);

  const eventAlbums = useMemo(() => events.filter((event) => event.type === "eventos"), [events]);
  const ensaioAlbums = useMemo(() => events.filter((event) => event.type === "ensaios"), [events]);
  const albumsForKind = destinationKind === "eventos" ? eventAlbums : ensaioAlbums;

  const albumSearchTerm = deferredAlbumSearch.trim().toLowerCase();
  const filteredAlbums = useMemo(() => {
    if (!albumSearchTerm) {
      return albumsForKind;
    }

    return albumsForKind.filter((album) => album.name.toLowerCase().includes(albumSearchTerm));
  }, [albumSearchTerm, albumsForKind]);

  useEffect(() => {
    if (destinationKind === "vitrine") {
      setSelectedAlbumId("");
      return;
    }

    setSelectedAlbumId((current) =>
      filteredAlbums.some((album) => album.id === current) ? current : (filteredAlbums[0]?.id ?? "")
    );
  }, [destinationKind, filteredAlbums]);

  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    setPreviewsLoading(true);
    setPreviewUrls([]);

    void (async () => {
      const previews = await Promise.all(
        pendingFiles.slice(0, PREVIEW_COUNT).map((file) => createImagePreview(file))
      );

      if (cancelled) {
        previews.forEach(revokeImagePreview);
        return;
      }

      createdUrls.push(...previews);
      setPreviewUrls(previews);
      setPreviewsLoading(false);
    })();

    return () => {
      cancelled = true;
      createdUrls.forEach(revokeImagePreview);
    };
  }, [pendingFiles]);

  function handleConfirm() {
    if (destinationKind !== "vitrine" && !selectedAlbumId) {
      setModalError(
        albumSearchTerm && albumsForKind.length
          ? "Nenhum álbum encontrado com esse nome."
          : `Selecione um álbum de ${destinationKind === "eventos" ? "eventos" : "ensaios"}.`
      );
      return;
    }

    onConfirm({
      kind: destinationKind,
      eventId: destinationKind === "vitrine" ? undefined : selectedAlbumId,
      albumName: getDestinationLabel(destinationKind, selectedAlbumId, events),
      isGroupPhoto
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      <button
        type="button"
        aria-label="Fechar seleção de destino"
        onClick={onClose}
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
      />

      <section className="relative flex max-h-[calc(100vh-64px)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-foreground/10 bg-surface-elevated shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
        <div className="border-b border-foreground/10 p-5 sm:p-6">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-accent">Destino do upload</p>
          <h2 className="mt-2 font-display text-2xl font-black uppercase tracking-[0.12em] text-foreground">
            Para onde vão as fotos?
          </h2>
          <p className="mt-2 text-sm text-foreground/42">
            {pendingFiles.length} {pendingFiles.length === 1 ? "arquivo selecionado" : "arquivos selecionados"}
          </p>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {previewsLoading
              ? Array.from({ length: Math.min(PREVIEW_COUNT, pendingFiles.length) }, (_, index) => (
                  <div
                    key={`preview-skeleton-${index}`}
                    className="h-14 w-14 shrink-0 animate-pulse rounded-xl border border-foreground/10 bg-foreground/[0.04]"
                  />
                ))
              : previewUrls.map((url) => (
                  <div
                    key={url}
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-foreground/10 bg-black/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" decoding="async" />
                  </div>
                ))}
            {pendingFiles.length > PREVIEW_COUNT ? (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-foreground/10 bg-foreground/[0.03] text-xs font-bold text-foreground/45">
                +{pendingFiles.length - PREVIEW_COUNT}
              </div>
            ) : null}
          </div>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {destinationOptions.map((option) => {
              const Icon = option.icon;
              const active = destinationKind === option.kind;

              return (
                <button
                  key={option.kind}
                  type="button"
                  onClick={() => {
                    setDestinationKind(option.kind);
                    setAlbumSearch("");
                    setModalError("");
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-accent/45 bg-accent/10 shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_12%,transparent)]"
                      : "border-foreground/10 bg-foreground/[0.02] hover:border-foreground/20"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      active ? "bg-accent/20 text-accent" : "bg-foreground/[0.04] text-foreground/45"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="mt-3 font-display text-sm font-black uppercase tracking-[0.1em] text-foreground">{option.label}</p>
                  <p className="mt-1 text-xs leading-5 text-foreground/38">{option.description}</p>
                </button>
              );
            })}
          </div>

          {destinationKind !== "vitrine" ? (
            <div className="mt-5 space-y-3">
              <label className="block text-sm font-semibold text-foreground/70">
                Buscar álbum
                <input
                  type="search"
                  value={albumSearch}
                  onChange={(event) => {
                    setAlbumSearch(event.target.value);
                    setModalError("");
                  }}
                  placeholder={`Buscar ${destinationKind === "eventos" ? "evento" : "ensaio"} por nome...`}
                  className="orange-focus mt-2 h-12 w-full rounded-2xl border border-foreground/10 bg-black/45 px-4 text-foreground placeholder:text-foreground/35"
                />
              </label>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground/70">
                  Álbum de {destinationKind === "eventos" ? "eventos" : "ensaios"}
                </p>

                <div className="max-h-48 overflow-y-auto rounded-2xl border border-foreground/10 bg-black/45 p-2">
                  {!albumsForKind.length ? (
                    <p className="px-3 py-4 text-sm text-foreground/40">Nenhum álbum cadastrado</p>
                  ) : !filteredAlbums.length ? (
                    <p className="px-3 py-4 text-sm text-foreground/40">Nenhum álbum encontrado</p>
                  ) : (
                    filteredAlbums.map((album) => {
                      const selected = selectedAlbumId === album.id;

                      return (
                        <button
                          key={album.id}
                          type="button"
                          onClick={() => {
                            setSelectedAlbumId(album.id);
                            setModalError("");
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                            selected
                              ? "bg-accent/15 text-foreground"
                              : "text-foreground/72 hover:bg-foreground/[0.04] hover:text-foreground"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{album.name}</span>
                            <span className="mt-0.5 block text-xs text-foreground/35">{formatAlbumDate(album)}</span>
                          </span>
                          <span className="shrink-0 text-xs text-foreground/35">
                            {album.status === "coming_soon" ? "Em breve" : "Publicado"}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {albumsForKind.length ? (
                <p className="text-xs text-foreground/32">
                  {filteredAlbums.length} de {albumsForKind.length}{" "}
                  {albumsForKind.length === 1 ? "álbum" : "álbuns"}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/8 px-4 py-3 text-sm text-[color-mix(in_srgb,var(--accent-bright)_75%,transparent)]">
              As fotos aparecerão na seção <span className="font-bold text-foreground">Vitrine</span> da home pública.
            </div>
          )}

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-violet-300/20 bg-violet-500/8 px-4 py-3">
            <input
              type="checkbox"
              checked={isGroupPhoto}
              onChange={(event) => setIsGroupPhoto(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-foreground/20 bg-black/40 accent-violet-400"
            />
            <span className="text-sm leading-relaxed text-foreground/70">
              <span className="font-semibold text-violet-200">Foto de grupo</span> — preenche cosplayer{" "}
              <span className="text-foreground">Grupo</span> e tag <span className="text-foreground">Grupo</span> automaticamente.
            </span>
          </label>

          {modalError ? (
            <p className="mt-4 rounded-2xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{modalError}</p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-foreground/10 p-5 sm:flex-row sm:justify-end sm:p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-foreground/10 bg-foreground/[0.03] px-5 py-3 text-xs font-black uppercase tracking-[0.12em] text-foreground/62 transition hover:border-foreground/25 hover:text-foreground"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={destinationKind !== "vitrine" && !albumsForKind.length}
            className="neon-button rounded-full px-6 py-3 text-xs disabled:cursor-not-allowed disabled:opacity-45"
          >
            Enviar {pendingFiles.length} {pendingFiles.length === 1 ? "foto" : "fotos"}
          </button>
        </div>
      </section>
    </div>
  );
}

export const UploadDestinationModal = memo(UploadDestinationModalComponent);
