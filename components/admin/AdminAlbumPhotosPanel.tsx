"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AdminPhotoInteractionBar } from "@/components/admin/AdminPhotoInteractionBar";
import { AdminPhotoCard } from "@/components/admin/AdminPhotoCard";
import { AlbumSettingsMenu } from "@/components/admin/AlbumSettingsMenu";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { BulkDeletePhotosDialog } from "@/components/admin/BulkDeletePhotosDialog";
import { BulkEditModal } from "@/components/admin/BulkEditModal";
import { DeletePhotoDialog } from "@/components/admin/DeletePhotoDialog";
import { SortablePhotoGrid, moveSelectedIdsBlock } from "@/components/admin/SortablePhotoGrid";
import { usePhotoSelection } from "@/hooks/usePhotoSelection";
import { useAdminDragReorder } from "@/hooks/AdminDragReorderContext";
import { usePendingUploads } from "@/hooks/PendingUploadsContext";
import { ALBUM_COVER_PLACEHOLDER_LABEL, resolveAlbumCoverUrl } from "@/lib/events/albumCover";
import { reorderPhotosByIds, sortPhotosByAlbumOrder } from "@/lib/photos/albumOrder";
import { PHOTO_COMPLETENESS_LABELS, summarizePhotoCompleteness } from "@/lib/photos/completeness";
import { isUploadingPlaceholderUrl } from "@/lib/photos/constants";
import type { Event, Photo } from "@/lib/types";
import { reorderAlbumPhotosAction, updateEventCoverAction } from "@/services/adminActions";

type AdminAlbumPhotosPanelProps = {
  album: Event;
  onClose: () => void;
  onAlbumUpdated: (album: Event) => void;
  onDeleteAlbumRequest: (album: Event) => void;
  onEditAlbumRequest: (album: Event) => void;
};

function formatAlbumDate(value: string | null) {
  if (!value) {
    return "Sem data";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

function mergeAlbumState(current: Event, updated: Event) {
  return { ...current, ...updated };
}

export function AdminAlbumPhotosPanel({
  album,
  onClose,
  onAlbumUpdated,
  onDeleteAlbumRequest,
  onEditAlbumRequest
}: AdminAlbumPhotosPanelProps) {
  const router = useRouter();
  const { getPendingForAlbum } = usePendingUploads();
  const [albumPhotos, setAlbumPhotos] = useState<Photo[]>([]);
  const [isLoadingAlbumPhotos, setIsLoadingAlbumPhotos] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [coverPhotoId, setCoverPhotoId] = useState<string | null>(null);
  const [coverError, setCoverError] = useState("");
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [reorderError, setReorderError] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isCoverPending, startCoverTransition] = useTransition();
  const [isReorderPending, startReorderTransition] = useTransition();
  const {
    selectedPhotoIds,
    selectionModeEnabled,
    bulkEditActive,
    togglePhotoSelection,
    handleSelectAll,
    handleClearSelection,
    resetSelection,
    deselectPhoto,
    setSelectionMode
  } = usePhotoSelection();
  const { effectiveDragEnabled } = useAdminDragReorder();

  const coverUrl = useMemo(() => resolveAlbumCoverUrl(album.cover_image), [album.cover_image]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    setIsLoadingAlbumPhotos(true);
    resetSelection();

    void fetch(`/api/photos?eventId=${album.id}&includeUnpublished=true`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { photos?: Photo[] }) => {
        if (!cancelled) {
          setAlbumPhotos(data.photos ?? []);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled && error instanceof Error && error.name !== "AbortError") {
          setAlbumPhotos([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingAlbumPhotos(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [album.id, resetSelection]);

  const pendingAlbumPhotos = getPendingForAlbum(album.id);
  const pendingPhotoIds = useMemo(
    () => new Set(pendingAlbumPhotos.map((item) => item.photoId).filter(Boolean)),
    [pendingAlbumPhotos]
  );

  const selectedAlbumPhotos = useMemo(
    () => albumPhotos.filter((photo) => !(pendingPhotoIds.has(photo.id) && isUploadingPlaceholderUrl(photo.url))),
    [albumPhotos, pendingPhotoIds]
  );

  const orderedAlbumPhotos = useMemo(() => sortPhotosByAlbumOrder(selectedAlbumPhotos), [selectedAlbumPhotos]);
  const photoIds = useMemo(() => orderedAlbumPhotos.map((photo) => photo.id), [orderedAlbumPhotos]);
  const totalAlbumPhotos = selectedAlbumPhotos.length + pendingAlbumPhotos.length;
  const completenessSummary = useMemo(() => summarizePhotoCompleteness(selectedAlbumPhotos), [selectedAlbumPhotos]);

  const handleSetCover = useCallback(
    (photo: Photo) => {
      if (album.cover_image === photo.url) {
        return;
      }

      setCoverError("");

      startCoverTransition(async () => {
        try {
          const updated = await updateEventCoverAction(album.id, photo.url);
          onAlbumUpdated(mergeAlbumState(album, updated));
          setCoverPhotoId(photo.id);
          router.refresh();
        } catch (caughtError) {
          setCoverError(caughtError instanceof Error ? caughtError.message : "Não foi possível definir a capa.");
        }
      });
    },
    [album, onAlbumUpdated, router]
  );

  const handlePhotoUpdated = useCallback((updated: Photo) => {
    setAlbumPhotos((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  }, []);

  const reloadPhotos = useCallback(() => {
    void fetch(`/api/photos?eventId=${album.id}&includeUnpublished=true`)
      .then((response) => response.json())
      .then((data: { photos?: Photo[] }) => setAlbumPhotos(data.photos ?? []));
  }, [album.id]);

  const onSelectAll = useCallback(() => handleSelectAll(photoIds), [handleSelectAll, photoIds]);

  const handleReorder = useCallback(
    (orderedIds: string[]) => {
      const previousPhotos = albumPhotos;

      setAlbumPhotos((current) => reorderPhotosByIds(current, orderedIds));
      setReorderError("");

      startReorderTransition(async () => {
        try {
          await reorderAlbumPhotosAction(album.id, orderedIds);
          router.refresh();
        } catch (caughtError) {
          setAlbumPhotos(previousPhotos);
          setReorderError(caughtError instanceof Error ? caughtError.message : "Não foi possível salvar a ordem.");
        }
      });
    },
    [album.id, albumPhotos, router]
  );

  const moveSelectedBlock = useCallback(
    (position: "start" | "end") => {
      if (selectedPhotoIds.size === 0) {
        return;
      }

      const nextIds = moveSelectedIdsBlock(photoIds, selectedPhotoIds, position);

      if (nextIds.join("|") === photoIds.join("|")) {
        return;
      }

      handleReorder(nextIds);
    },
    [handleReorder, photoIds, selectedPhotoIds]
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8" data-admin-overlay>
        <button
          type="button"
          aria-label="Fechar fotos do álbum"
          onClick={onClose}
          className="absolute inset-0 bg-black/80"
        />

        <section className="relative flex max-h-[calc(100vh-64px)] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border border-foreground/10 bg-surface-elevated shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
          <div className="border-b border-foreground/10 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-accent">Fotos do álbum</p>
                <h2 className="mt-2 font-display text-2xl font-black uppercase tracking-[0.12em] text-foreground">{album.name}</h2>
                <p className="mt-2 text-sm text-foreground/42">
                  {totalAlbumPhotos} fotos vinculadas · {formatAlbumDate(album.event_date)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <AlbumSettingsMenu
                  album={album}
                  onDeleteRequest={onDeleteAlbumRequest}
                  onEditRequest={onEditAlbumRequest}
                  alwaysVisible
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 bg-black/40 text-foreground/55 transition hover:border-accent/45 hover:text-accent"
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-3">
              <div className="relative aspect-[4/5] h-16 shrink-0 overflow-hidden rounded-xl border border-accent/35 bg-black/40">
                {coverUrl ? (
                  <Image src={coverUrl} alt="" fill sizes="64px" className="object-cover" />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-black/40" aria-hidden />
                    <span className="absolute left-1 top-1 z-10 rounded-full border border-foreground/15 bg-black/70 px-1 py-px text-[7px] font-black uppercase leading-none tracking-[0.06em] text-foreground/50">
                      {ALBUM_COVER_PLACEHOLDER_LABEL}
                    </span>
                  </>
                )}
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-accent">Capa atual</p>
                <p className="mt-1 text-sm text-foreground/55">
                  {coverUrl ? "Esta imagem aparece no card do álbum." : "Use o botão Usar como capa no painel de cada foto."}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/45">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-success" />
                {PHOTO_COMPLETENESS_LABELS.complete}: {completenessSummary.complete}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-warning" />
                {PHOTO_COMPLETENESS_LABELS.partial}: {completenessSummary.partial}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-error" />
                {PHOTO_COMPLETENESS_LABELS.empty}: {completenessSummary.empty}
              </span>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            <div ref={scrollContainerRef} className={`nikari-scroll admin-scroll-orange overflow-y-auto p-4 sm:p-5 ${selectionModeEnabled ? "pb-36 lg:pb-5" : ""}`}>
              {coverError ? (
                <p className="mb-4 rounded-2xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{coverError}</p>
              ) : null}

              {isLoadingAlbumPhotos ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl border border-foreground/10 bg-foreground/[0.04]" />
                  ))}
                </div>
              ) : totalAlbumPhotos ? (
                <>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-foreground/35">
                      <span className="hidden sm:inline">
                        Ative Selecionar ou Reordenar quando precisar · lápis ao passar o mouse no desktop
                      </span>
                      <span className="sm:hidden">Ative Selecionar ou Reordenar · ⋮ para editar cada foto</span>
                    </p>
                    <AdminPhotoInteractionBar
                      selectionModeEnabled={selectionModeEnabled}
                      onSelectionModeChange={setSelectionMode}
                    />
                  </div>
                  {reorderError ? (
                    <p className="mb-4 rounded-2xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{reorderError}</p>
                  ) : null}
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {pendingAlbumPhotos.map((pending) => (
                      <article
                        key={pending.id}
                        className="overflow-hidden rounded-2xl border border-dashed border-accent/35 bg-accent/5 [content-visibility:auto] [contain-intrinsic-size:auto_280px]"
                      >
                        <div className="relative aspect-[4/5] bg-[var(--photo-mat)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={pending.previewUrl} alt={pending.name} className="h-full w-full object-cover opacity-90" decoding="async" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                          <span className="absolute left-2 top-2 rounded-full border border-accent/40 bg-black/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--accent-bright)]">
                            Enviando
                          </span>
                          <div className="absolute inset-x-3 bottom-3">
                            <div className="h-1 overflow-hidden rounded-full bg-foreground/10">
                              <div className="h-full rounded-full bg-accent" style={{ width: `${pending.progress ?? 8}%` }} />
                            </div>
                          </div>
                        </div>
                        <div className="p-3">
                          <p className="truncate text-xs font-bold text-foreground">{pending.name}</p>
                          <p className="mt-1 text-[10px] text-foreground/35">Preview local · upload em andamento</p>
                        </div>
                      </article>
                    ))}
                  </div>

                  <SortablePhotoGrid
                    items={orderedAlbumPhotos}
                    selectedIds={selectedPhotoIds}
                    scrollContainerRef={scrollContainerRef}
                    dragEnabled={effectiveDragEnabled}
                    onReorder={handleReorder}
                    renderItem={(photo, { dragHandleProps }) => {
                      const index = photoIds.indexOf(photo.id);

                      return (
                        <AdminPhotoCard
                          photo={photo}
                          isCover={album.cover_image === photo.url}
                          isCoverPending={isCoverPending && coverPhotoId === photo.id}
                          isSelected={selectedPhotoIds.has(photo.id)}
                          bulkEditActive={bulkEditActive || isReorderPending}
                          dragHandleProps={dragHandleProps}
                          onToggleSelect={
                            selectionModeEnabled
                              ? (photoId, shiftKey) =>
                                  togglePhotoSelection(photoId, { index, shiftKey, orderedIds: photoIds })
                              : undefined
                          }
                          onSetCover={handleSetCover}
                          onDelete={setPhotoToDelete}
                          onUpdated={handlePhotoUpdated}
                        />
                      );
                    }}
                  />
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-foreground/10 bg-foreground/[0.015] px-6 py-16 text-center">
                  <p className="font-display text-sm font-black uppercase tracking-[0.16em] text-foreground/45">Nenhuma foto neste álbum</p>
                  <p className="mt-2 text-xs text-foreground/32">As fotos vinculadas a este álbum aparecerão aqui.</p>
                </div>
              )}
            </div>

            <BulkActionBar
              selectedCount={selectedPhotoIds.size}
              totalCount={selectedAlbumPhotos.length}
              onSelectAll={onSelectAll}
              onClearSelection={handleClearSelection}
              onEditRequest={() => setBulkEditOpen(true)}
              onDeleteRequest={() => setBulkDeleteOpen(true)}
              onMoveToTop={() => moveSelectedBlock("start")}
              onMoveToBottom={() => moveSelectedBlock("end")}
            />
          </div>
        </section>
      </div>

      <BulkEditModal
        open={bulkEditOpen}
        photoIds={Array.from(selectedPhotoIds)}
        onClose={() => setBulkEditOpen(false)}
        onApplied={() => {
          reloadPhotos();
          handleClearSelection();
          router.refresh();
        }}
      />

      <BulkDeletePhotosDialog
        open={bulkDeleteOpen}
        photoIds={Array.from(selectedPhotoIds)}
        totalCount={selectedAlbumPhotos.length}
        contextLabel={album.name}
        onClose={() => setBulkDeleteOpen(false)}
        onDeleted={(deletedIds) => {
          const deletedSet = new Set(deletedIds);
          const removedCover = albumPhotos.some(
            (photo) => deletedSet.has(photo.id) && photo.url === album.cover_image
          );

          setAlbumPhotos((current) => current.filter((item) => !deletedSet.has(item.id)));
          handleClearSelection();

          if (removedCover) {
            onAlbumUpdated({ ...album, cover_image: null });
          }
        }}
      />

      <DeletePhotoDialog
        photo={photoToDelete}
        onClose={() => setPhotoToDelete(null)}
        onDeleted={(photo) => {
          setAlbumPhotos((current) => current.filter((item) => item.id !== photo.id));
          deselectPhoto(photo.id);
          if (album.cover_image === photo.url) {
            onAlbumUpdated({ ...album, cover_image: null });
          }
        }}
      />
    </>
  );
}
