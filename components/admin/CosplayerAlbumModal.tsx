"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminPhotoInteractionBar } from "@/components/admin/AdminPhotoInteractionBar";
import { AdminPhotoCard } from "@/components/admin/AdminPhotoCard";
import { BulkActionBar } from "@/components/admin/BulkActionBar";
import { BulkDeletePhotosDialog } from "@/components/admin/BulkDeletePhotosDialog";
import { BulkEditModal } from "@/components/admin/BulkEditModal";
import { DeletePhotoDialog } from "@/components/admin/DeletePhotoDialog";
import { usePhotoSelection } from "@/hooks/usePhotoSelection";
import {
  PHOTO_COMPLETENESS_LABELS,
  sortPhotosForAdminCatalog,
  summarizePhotoCompleteness
} from "@/lib/photos/completeness";
import { isGroupCosplayer, isPlaceholderCosplayer, UNASSIGNED_COSPLAYER_NAME, UNASSIGNED_COSPLAYER_SLUG } from "@/lib/photos/groupPhoto";
import { cosplayerToSlug, hasAssignedCosplayer, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import {
  GROUP_ALBUM_HEADER_CLASS,
  PLACEHOLDER_ALBUM_HEADER_CLASS,
  UNASSIGNED_ALBUM_HEADER_CLASS
} from "@/lib/photos/tagColors";
import type { Photo } from "@/lib/types";

type CosplayerAlbumModalProps = {
  cosplayer: string;
  slug: string;
  open: boolean;
  onClose: () => void;
  onCatalogChanged?: () => void;
};

export function CosplayerAlbumModal({ cosplayer, slug, open, onClose, onCatalogChanged }: CosplayerAlbumModalProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null);
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [externalUrl, setExternalUrl] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [showMobileExtras, setShowMobileExtras] = useState(false);
  const canEditProfile = slug !== UNASSIGNED_COSPLAYER_SLUG;
  const isGroupAlbum = isGroupCosplayer(cosplayer);
  const isPlaceholderAlbum = isPlaceholderCosplayer(cosplayer);
  const isUnassignedAlbum = slug === UNASSIGNED_COSPLAYER_SLUG;
  const headerClass = isGroupAlbum
    ? GROUP_ALBUM_HEADER_CLASS
    : isPlaceholderAlbum
      ? PLACEHOLDER_ALBUM_HEADER_CLASS
      : isUnassignedAlbum
        ? UNASSIGNED_ALBUM_HEADER_CLASS
        : "";
  const {
    selectedPhotoIds,
    selectionModeEnabled,
    bulkEditActive,
    togglePhotoSelection,
    deselectPhoto,
    handleSelectAll,
    handleClearSelection,
    resetSelection,
    setSelectionMode
  } = usePhotoSelection();

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      resetSelection();
      setBulkEditOpen(false);
      setShowMobileExtras(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    setIsLoading(true);
    resetSelection();

    void fetch(`/api/photos?cosplayerSlug=${encodeURIComponent(slug)}&includeUnpublished=true`, {
      signal: controller.signal
    })
      .then((response) => response.json())
      .then((data: { photos?: Photo[] }) => {
        if (!cancelled) {
          setPhotos(data.photos ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPhotos([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [open, slug, resetSelection]);

  useEffect(() => {
    if (!open || !canEditProfile) {
      setExternalUrl("");
      setProfileMessage(null);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    setProfileLoading(true);
    setProfileMessage(null);

    void fetch(`/api/admin/cosplayer-profiles?slug=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { profile?: { external_url?: string | null } | null }) => {
        if (!cancelled) {
          setExternalUrl(data.profile?.external_url ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setExternalUrl("");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setProfileLoading(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [open, slug, canEditProfile]);

  const sortedPhotos = useMemo(() => sortPhotosForAdminCatalog(photos), [photos]);
  const photoIds = useMemo(() => sortedPhotos.map((photo) => photo.id), [sortedPhotos]);
  const completenessSummary = useMemo(() => summarizePhotoCompleteness(photos), [photos]);

  const reloadPhotos = useCallback(() => {
    void fetch(`/api/photos?cosplayerSlug=${encodeURIComponent(slug)}&includeUnpublished=true`)
      .then((response) => response.json())
      .then((data: { photos?: Photo[] }) => setPhotos(data.photos ?? []));
  }, [slug]);

  const handlePhotoUpdated = useCallback(
    (updated: Photo) => {
      if (slug === UNASSIGNED_COSPLAYER_SLUG && hasAssignedCosplayer(updated.cosplayer)) {
        setPhotos((current) => current.filter((item) => item.id !== updated.id));
        onCatalogChanged?.();
        return;
      }

      if (slug !== UNASSIGNED_COSPLAYER_SLUG && cosplayerToSlug(updated.cosplayer) !== cosplayerToSlug(slug)) {
        setPhotos((current) => current.filter((item) => item.id !== updated.id));
        onCatalogChanged?.();
        return;
      }

      setPhotos((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    },
    [onCatalogChanged, slug]
  );

  const onSelectAll = useCallback(() => handleSelectAll(photoIds), [handleSelectAll, photoIds]);

  const handleSaveProfileLink = useCallback(async () => {
    if (!canEditProfile) {
      return;
    }

    setProfileSaving(true);
    setProfileMessage(null);

    try {
      const response = await fetch("/api/admin/cosplayer-profiles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          displayName: cosplayer,
          externalUrl: externalUrl.trim() || null
        })
      });

      const data = (await response.json()) as { profile?: { external_url?: string | null }; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível salvar o link.");
      }

      setExternalUrl(data.profile?.external_url ?? "");
      setProfileMessage(externalUrl.trim() ? "Link salvo para todas as fotos deste cosplayer." : "Link removido.");
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : "Não foi possível salvar o link.");
    } finally {
      setProfileSaving(false);
    }
  }, [canEditProfile, cosplayer, externalUrl, slug]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:px-4 sm:py-8" data-admin-overlay>
      <button type="button" aria-label="Fechar álbum do cosplayer" onClick={onClose} className="absolute inset-0 bg-black/90 sm:bg-black/80" />

      <section className="relative flex h-[100dvh] max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[1.75rem] border border-white/10 bg-[#101010] shadow-[0_32px_90px_rgba(0,0,0,0.6)] sm:h-auto sm:max-h-[calc(100vh-64px)] sm:rounded-[2rem]">
        <div className={`shrink-0 border-b border-white/10 p-4 sm:p-5 ${headerClass}`}>
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15 sm:hidden" />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p
                className={`text-[10px] font-black uppercase tracking-[0.22em] sm:tracking-[0.28em] ${
                  isGroupAlbum
                    ? "text-violet-200/80"
                    : isPlaceholderAlbum
                      ? "text-red-200/80"
                      : "text-[#ff6600]"
                }`}
              >
                {isGroupAlbum ? "Álbum de grupos" : isPlaceholderAlbum ? "Álbum --" : "Álbum do cosplayer"}
              </p>
              <h2 className="mt-1.5 truncate font-display text-lg font-black uppercase tracking-[0.1em] text-white sm:mt-2 sm:text-2xl sm:tracking-[0.12em]">
                {cosplayer}
              </h2>
              <p className="mt-1 text-xs text-white/42 sm:mt-2 sm:text-sm">
                {photos.length} fotos
                {isGroupAlbum ? (
                  <span className="hidden sm:inline"> · use a tag grupo + contexto (ex.: lol, ccxp-2025)</span>
                ) : null}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/55 transition hover:border-[#ff6600]/45 hover:text-[#ff6600] sm:h-10 sm:w-10"
              aria-label="Fechar"
            >
              ×
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/45 sm:mt-4 sm:gap-3 sm:tracking-[0.12em]">
            <span className="inline-flex items-center gap-1.5" title={`${PHOTO_COMPLETENESS_LABELS.empty}: ${completenessSummary.empty}`}>
              <span className="h-2 w-2 rounded-full bg-red-500 sm:h-2.5 sm:w-2.5" />
              <span className="hidden sm:inline">{PHOTO_COMPLETENESS_LABELS.empty}:</span>
              {completenessSummary.empty}
            </span>
            <span className="inline-flex items-center gap-1.5" title={`${PHOTO_COMPLETENESS_LABELS.partial}: ${completenessSummary.partial}`}>
              <span className="h-2 w-2 rounded-full bg-amber-400 sm:h-2.5 sm:w-2.5" />
              <span className="hidden sm:inline">{PHOTO_COMPLETENESS_LABELS.partial}:</span>
              {completenessSummary.partial}
            </span>
            <span className="inline-flex items-center gap-1.5" title={`${PHOTO_COMPLETENESS_LABELS.complete}: ${completenessSummary.complete}`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500 sm:h-2.5 sm:w-2.5" />
              <span className="hidden sm:inline">{PHOTO_COMPLETENESS_LABELS.complete}:</span>
              {completenessSummary.complete}
            </span>
          </div>

          {canEditProfile ? (
            <>
              <button
                type="button"
                onClick={() => setShowMobileExtras((current) => !current)}
                className="mt-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-white/55 transition hover:border-white/20 sm:hidden"
                aria-expanded={showMobileExtras}
              >
                <span>Link do álbum</span>
                <span className="text-[#ff9a3d]">{showMobileExtras ? "Ocultar" : "Abrir"}</span>
              </button>

              <div className={`mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4 ${showMobileExtras ? "block" : "hidden sm:block"}`}>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#ff6600]">Link do álbum</p>
                <p className="mt-1 hidden text-xs leading-5 text-white/42 sm:block">
                  Instagram ou URL externa — vale para todas as fotos com o nome <span className="text-white/70">{cosplayer}</span>
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={externalUrl}
                    onChange={(event) => setExternalUrl(event.target.value)}
                    disabled={profileLoading || profileSaving}
                    placeholder="@usuario ou https://instagram.com/..."
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/35 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/28 focus:border-[#ff6600]/45 sm:px-4"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveProfileLink()}
                    disabled={profileLoading || profileSaving}
                    className="shrink-0 rounded-xl border border-[#ff6600]/35 bg-[#ff6600]/12 px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.14em] text-[#ff9a3d] transition hover:border-[#ff6600]/55 hover:bg-[#ff6600]/20 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {profileSaving ? "Salvando..." : "Salvar link"}
                  </button>
                </div>
                {profileLoading ? <p className="mt-2 text-xs text-white/35">Carregando link do álbum...</p> : null}
                {profileMessage ? <p className="mt-2 text-xs text-white/55">{profileMessage}</p> : null}
              </div>
            </>
          ) : null}
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className={`nikari-scroll admin-scroll-orange min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 ${selectionModeEnabled ? "pb-36 lg:pb-5" : ""}`}>
            {isLoading ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
                ))}
              </div>
            ) : photos.length ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/35 sm:hidden">
                    Ative Selecionar · ⋮ para editar cada foto
                  </p>
                  <p className="mb-0 hidden text-xs font-bold uppercase tracking-[0.16em] text-white/35 sm:block">
                    Ative Selecionar quando precisar · Shift + clique seleciona intervalo
                  </p>
                  <AdminPhotoInteractionBar
                    selectionModeEnabled={selectionModeEnabled}
                    onSelectionModeChange={setSelectionMode}
                    showReorder={false}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4">
                  {sortedPhotos.map((photo, index) => (
                    <AdminPhotoCard
                      key={photo.id}
                      photo={photo}
                      showCoverAction={false}
                      compactFooter
                      isSelected={selectedPhotoIds.has(photo.id)}
                      bulkEditActive={bulkEditActive}
                      onToggleSelect={
                        selectionModeEnabled
                          ? (photoId, shiftKey) =>
                              togglePhotoSelection(photoId, { index, shiftKey, orderedIds: photoIds })
                          : undefined
                      }
                      onDelete={setPhotoToDelete}
                      onUpdated={handlePhotoUpdated}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
                <p className="font-display text-sm font-black uppercase tracking-[0.16em] text-white/45">Nenhuma foto encontrada</p>
              </div>
            )}
          </div>

          <BulkActionBar
            selectedCount={selectedPhotoIds.size}
            totalCount={photos.length}
            onSelectAll={onSelectAll}
            onClearSelection={handleClearSelection}
            onEditRequest={() => setBulkEditOpen(true)}
            onDeleteRequest={() => setBulkDeleteOpen(true)}
          />
        </div>
      </section>

      <BulkEditModal
        open={bulkEditOpen}
        photoIds={Array.from(selectedPhotoIds)}
        onClose={() => setBulkEditOpen(false)}
        onApplied={() => {
          reloadPhotos();
          handleClearSelection();
          onCatalogChanged?.();
        }}
      />

      <BulkDeletePhotosDialog
        open={bulkDeleteOpen}
        photoIds={Array.from(selectedPhotoIds)}
        totalCount={photos.length}
        contextLabel={slug === UNASSIGNED_COSPLAYER_SLUG ? UNASSIGNED_COSPLAYER_NAME : cosplayer}
        onClose={() => setBulkDeleteOpen(false)}
        onDeleted={(deletedIds) => {
          const deletedSet = new Set(deletedIds);
          setPhotos((current) => current.filter((item) => !deletedSet.has(item.id)));
          handleClearSelection();
        }}
      />

      <DeletePhotoDialog
        photo={photoToDelete}
        onClose={() => setPhotoToDelete(null)}
        onDeleted={(photo) => {
          setPhotos((current) => current.filter((item) => item.id !== photo.id));
          deselectPhoto(photo.id);
        }}
      />
    </div>
  );
}
