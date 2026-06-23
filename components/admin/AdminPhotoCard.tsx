"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditIcon } from "@/components/admin/AdminIcons";
import { AdminPhotoManagePanel } from "@/components/admin/AdminPhotoManagePanel";
import { COSPLAYER_AUTOCOMPLETE_MENU_SELECTOR } from "@/components/admin/CosplayerAutocompleteInput";
import { TAG_AUTOCOMPLETE_MENU_SELECTOR } from "@/components/admin/TagAutocompleteInput";
import { PhotoActionSheet } from "@/components/admin/PhotoActionSheet";
import { PhotoCompletenessBadge } from "@/components/admin/PhotoCompletenessBadge";
import { PhotoImage } from "@/components/gallery/PhotoImage";
import { PhotoMarkCheckbox } from "@/components/gallery/PhotoMarkCheckbox";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { getPublicTagChipClass } from "@/lib/photos/tagColors";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { formatVisibleTag } from "@/lib/photos/tags";
import type { Photo } from "@/lib/types";

type AdminPhotoCardProps = {
  photo: Photo;
  isCover?: boolean;
  isCoverPending?: boolean;
  showCoverAction?: boolean;
  isSelected?: boolean;
  bulkEditActive?: boolean;
  onToggleSelect?: (photoId: string, shiftKey: boolean) => void;
  onSetCover?: (photo: Photo) => void;
  onDelete?: (photo: Photo) => void;
  onUpdated?: (photo: Photo) => void;
  dragHandleProps?: Record<string, unknown>;
  compactFooter?: boolean;
};

const POPOVER_WIDTH = 288;
const POPOVER_GAP = 8;

type PopoverPosition = {
  top: number;
  left: number;
  maxHeight: number;
};

function computePopoverPosition(anchor: DOMRect): PopoverPosition {
  const width = Math.min(POPOVER_WIDTH, window.innerWidth - 16);
  let left = anchor.right - width;
  left = Math.max(8, Math.min(left, window.innerWidth - width - 8));

  const spaceAbove = anchor.top - POPOVER_GAP - 8;
  const spaceBelow = window.innerHeight - anchor.bottom - POPOVER_GAP - 8;

  if (spaceAbove >= 200 || spaceAbove >= spaceBelow) {
    return {
      top: Math.max(8, anchor.top - POPOVER_GAP),
      left,
      maxHeight: Math.max(160, spaceAbove)
    };
  }

  return {
    top: anchor.bottom + POPOVER_GAP,
    left,
    maxHeight: Math.max(160, spaceBelow)
  };
}

function AdminPhotoCardComponent({
  photo,
  isCover = false,
  isCoverPending = false,
  showCoverAction = true,
  isSelected = false,
  bulkEditActive = false,
  onToggleSelect,
  onSetCover,
  onDelete,
  onUpdated,
  dragHandleProps,
  compactFooter = false
}: AdminPhotoCardProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<PopoverPosition | null>(null);
  const [popoverAbove, setPopoverAbove] = useState(true);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const positionFrameRef = useRef(0);

  const visibleTags = useMemo(() => visiblePhotoTags(photo.tags), [photo.tags]);
  const cosplayerLabel = useMemo(() => normalizeCosplayerInput(photo.cosplayer), [photo.cosplayer]);
  const selectable = Boolean(onToggleSelect);
  const showIndividualEdit = !bulkEditActive;

  const updatePopoverPosition = useCallback(() => {
    const anchor = anchorRef.current;

    if (!anchor) {
      return;
    }

    const rect = anchor.getBoundingClientRect();
    const spaceAbove = rect.top - POPOVER_GAP - 8;
    const spaceBelow = window.innerHeight - rect.bottom - POPOVER_GAP - 8;
    const position = computePopoverPosition(rect);

    setPopoverAbove(spaceAbove >= 200 || spaceAbove >= spaceBelow);
    setPopoverPosition(position);
  }, []);

  const schedulePopoverPositionUpdate = useCallback(() => {
    cancelAnimationFrame(positionFrameRef.current);
    positionFrameRef.current = requestAnimationFrame(updatePopoverPosition);
  }, [updatePopoverPosition]);

  const closePopover = useCallback(() => {
    setPopoverOpen(false);
    setPopoverPosition(null);
  }, []);

  const openPopover = useCallback(() => {
    updatePopoverPosition();
    setPopoverOpen(true);
  }, [updatePopoverPosition]);

  useEffect(() => {
    if (!popoverOpen) {
      return;
    }

    updatePopoverPosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }

      if (
        target instanceof Element &&
        (target.closest(TAG_AUTOCOMPLETE_MENU_SELECTOR) || target.closest(COSPLAYER_AUTOCOMPLETE_MENU_SELECTOR))
      ) {
        return;
      }

      closePopover();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePopover();
      }
    }

    window.addEventListener("resize", schedulePopoverPositionUpdate, { passive: true });
    window.addEventListener("scroll", schedulePopoverPositionUpdate, { capture: true, passive: true });
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(positionFrameRef.current);
      window.removeEventListener("resize", schedulePopoverPositionUpdate);
      window.removeEventListener("scroll", schedulePopoverPositionUpdate, true);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [popoverOpen, closePopover, schedulePopoverPositionUpdate, updatePopoverPosition]);

  useEffect(() => {
    if (bulkEditActive) {
      closePopover();
    }
  }, [bulkEditActive, closePopover]);

  const handleToggleSelect = useCallback(
    (shiftKey: boolean) => {
      onToggleSelect?.(photo.id, shiftKey);
    },
    [onToggleSelect, photo.id]
  );

  const handleSetCover = useCallback(() => {
    onSetCover?.(photo);
  }, [onSetCover, photo]);

  const handleDelete = useCallback(() => {
    onDelete?.(photo);
  }, [onDelete, photo]);

  const handleUpdated = useCallback(
    (updated: Photo) => {
      onUpdated?.(updated);
    },
    [onUpdated]
  );

  function togglePopover() {
    if (!showIndividualEdit) {
      return;
    }

    if (popoverOpen) {
      closePopover();
      return;
    }

    openPopover();
  }

  const popover =
    popoverOpen && popoverPosition && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={`Editar ${photo.title}`}
            className="fixed z-[120] w-[min(18rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-foreground/10 bg-surface-elevated shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
            style={{
              left: popoverPosition.left,
              width: Math.min(POPOVER_WIDTH, window.innerWidth - 16),
              maxHeight: popoverPosition.maxHeight,
              ...(popoverAbove
                ? { bottom: window.innerHeight - popoverPosition.top }
                : { top: popoverPosition.top })
            }}
          >
            <div className="flex max-h-[inherit] flex-col">
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-foreground/[0.06] px-3 py-2.5">
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-bright)]">Editar foto</p>
                <button
                  type="button"
                  onClick={closePopover}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-foreground/10 text-sm text-foreground/50 transition hover:text-foreground"
                  aria-label="Fechar"
                >
                  ×
                </button>
              </div>
              <div className="min-h-0 overflow-y-auto p-3">
                <AdminPhotoManagePanel
                  photo={photo}
                  isCover={isCover}
                  isCoverPending={isCoverPending}
                  showCoverAction={showCoverAction}
                  onSetCover={onSetCover ? handleSetCover : undefined}
                  onDelete={onDelete ? handleDelete : undefined}
                  onUpdated={handleUpdated}
                  compact
                />
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <article
        className={`group relative overflow-hidden rounded-2xl border bg-foreground/[0.025] max-lg:[content-visibility:visible] lg:[content-visibility:auto] [contain-intrinsic-size:auto_280px] ${
          popoverOpen ? "z-10 ring-1 ring-accent/30" : ""
        } ${isCover ? "border-accent/70 shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_18%,transparent)]" : "border-foreground/10 hover:border-foreground/20"}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-[var(--photo-mat)]">
          <PhotoImage photo={photo} alt={photo.title} fill sizes="(min-width: 768px) 25vw, 50vw" />

            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2">
              <PhotoCompletenessBadge
                photo={photo}
                className="pointer-events-auto rounded-full border border-foreground/10 bg-black/60 px-1.5 py-1 max-lg:backdrop-blur-none lg:backdrop-blur-[2px]"
              />

              {selectable ? (
                <PhotoMarkCheckbox
                  checked={isSelected}
                  onChange={handleToggleSelect}
                  label={`Selecionar ${photo.title}`}
                  className="pointer-events-auto relative shrink-0"
                />
              ) : null}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-2">
              <div className="min-w-0">
                {isCover ? (
                  <span className="pointer-events-auto inline-flex rounded-full border border-accent/40 bg-accent/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                    Capa
                  </span>
                ) : null}
              </div>

              <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                {showIndividualEdit ? (
                  <button
                    ref={anchorRef}
                    type="button"
                    onClick={togglePopover}
                    aria-expanded={popoverOpen}
                    aria-label={`Editar metadados de ${photo.title}`}
                    className={`hidden h-8 w-8 items-center justify-center rounded-full border shadow-lg bg-black/75 transition lg:flex ${
                      popoverOpen
                        ? "border-accent/50 bg-accent text-[var(--accent-ink)] opacity-100"
                        : "border-foreground/15 text-foreground/80 opacity-0 hover:border-accent/40 hover:bg-black/90 hover:text-[var(--accent-bright)] group-hover:opacity-100"
                    }`}
                  >
                    <EditIcon className="h-4 w-4" />
                  </button>
                ) : null}

                {dragHandleProps ? (
                  <button
                    type="button"
                    className="flex h-8 w-8 cursor-grab items-center justify-center rounded-full border border-foreground/15 bg-black/75 text-foreground/75 shadow-lg touch-none active:cursor-grabbing"
                    aria-label={`Arrastar ${photo.title}`}
                    {...dragHandleProps}
                  >
                    <DragGripIcon className="h-3.5 w-3.5" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border border-foreground/15 bg-black/75 text-lg text-foreground/80 shadow-lg transition hover:border-accent/40 hover:bg-black/90 hover:text-[var(--accent-bright)] lg:hidden ${
                    bulkEditActive ? "pointer-events-none opacity-35" : ""
                  }`}
                  aria-label={`Gerenciar ${photo.title}`}
                  disabled={bulkEditActive}
                >
                  ⋮
                </button>
              </div>
            </div>
        </div>

        <div className={`border-t border-foreground/[0.04] ${compactFooter ? "p-2" : "p-3"}`}>
          <p className={`truncate font-bold text-foreground ${compactFooter ? "text-[11px]" : "text-xs"}`}>{photo.title}</p>
          {!compactFooter && cosplayerLabel ? (
            <p className="mt-1 truncate text-[10px] font-semibold text-[var(--accent-bright)]">{cosplayerLabel}</p>
          ) : null}
          {visibleTags.length ? (
            <div className={`flex flex-wrap gap-1 ${compactFooter ? "mt-1" : "mt-1.5"}`}>
              {visibleTags.slice(0, compactFooter ? 2 : 4).map((tag, index) => (
                <span key={tag} className={getPublicTagChipClass(tag, index, true)}>
                  {formatVisibleTag(tag)}
                </span>
              ))}
              {visibleTags.length > (compactFooter ? 2 : 4) ? (
                <span className="text-[10px] text-foreground/30">+{visibleTags.length - (compactFooter ? 2 : 4)}</span>
              ) : null}
            </div>
          ) : compactFooter ? null : (
            <p className="mt-1 text-[10px] text-foreground/25">Sem tags</p>
          )}
        </div>
      </article>

      {popover}

      {sheetOpen ? (
        <PhotoActionSheet open title={photo.title} onClose={() => setSheetOpen(false)}>
          <AdminPhotoManagePanel
            photo={photo}
            isCover={isCover}
            isCoverPending={isCoverPending}
            showCoverAction={showCoverAction}
            onSetCover={
              onSetCover
                ? () => {
                    handleSetCover();
                    setSheetOpen(false);
                  }
                : undefined
            }
            onDelete={
              onDelete
                ? () => {
                    handleDelete();
                    setSheetOpen(false);
                  }
                : undefined
            }
            onUpdated={handleUpdated}
            onClose={() => setSheetOpen(false)}
          />
        </PhotoActionSheet>
      ) : null}
    </>
  );
}

function photoCardPropsAreEqual(prev: AdminPhotoCardProps, next: AdminPhotoCardProps) {
  return (
    prev.photo === next.photo &&
    prev.isCover === next.isCover &&
    prev.isCoverPending === next.isCoverPending &&
    prev.showCoverAction === next.showCoverAction &&
    prev.isSelected === next.isSelected &&
    prev.bulkEditActive === next.bulkEditActive &&
    prev.onToggleSelect === next.onToggleSelect &&
    prev.onSetCover === next.onSetCover &&
    prev.onDelete === next.onDelete &&
    prev.onUpdated === next.onUpdated &&
    prev.compactFooter === next.compactFooter &&
    Boolean(prev.dragHandleProps) === Boolean(next.dragHandleProps)
  );
}

export const AdminPhotoCard = memo(AdminPhotoCardComponent, photoCardPropsAreEqual);

function DragGripIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
      <circle cx="5.5" cy="4" r="1.1" />
      <circle cx="10.5" cy="4" r="1.1" />
      <circle cx="5.5" cy="8" r="1.1" />
      <circle cx="10.5" cy="8" r="1.1" />
      <circle cx="5.5" cy="12" r="1.1" />
      <circle cx="10.5" cy="12" r="1.1" />
    </svg>
  );
}
