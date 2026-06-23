"use client";

import { GalleryPhotoCountBadge, type GalleryPhotoCountTone } from "@/components/gallery/GalleryPhotoCountBadge";
import { GalleryPhotoHelpTip } from "@/components/gallery/GalleryPhotoHelpTip";
import { usePhotoSelectionActions, usePhotoSelectionCount, usePhotoSelectionMode } from "@/contexts/PhotoSelectionContext";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";

type GallerySelectionToolbarProps = {
  className?: string;
  photoCount?: number;
  photoCountTone?: GalleryPhotoCountTone;
};

export function GallerySelectionToolbar({
  className = "",
  photoCount,
  photoCountTone = "default"
}: GallerySelectionToolbarProps) {
  const selectionMode = usePhotoSelectionMode();
  const selectionCount = usePhotoSelectionCount();
  const { toggleSelectionMode } = usePhotoSelectionActions();

  return (
    <div className={`mb-4 flex flex-wrap items-center justify-end gap-3 sm:gap-4 ${className}`}>
      <div className="mr-auto flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
        {photoCount !== undefined ? (
          <GalleryPhotoCountBadge photoCount={photoCount} tone={photoCountTone} />
        ) : null}

        {selectionMode ? (
          <p className="text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-foreground/45">
            {selectionCount
              ? `Toque nas fotos para marcar · ${selectionCount} selecionada(s)`
              : "Toque nas fotos para marcar"}
          </p>
        ) : null}
      </div>

      <label className="inline-flex h-7 cursor-pointer items-center gap-2">
        <span className="whitespace-nowrap text-[10px] font-bold uppercase leading-none tracking-[0.12em] text-foreground/45">
          Selecionar fotos
        </span>
        <GalleryPhotoHelpTip />
        <ToggleSwitch
          checked={selectionMode}
          onChange={toggleSelectionMode}
          ariaLabel={selectionMode ? "Desativar seleção de fotos" : "Ativar seleção de fotos"}
          knobClassName="bg-foreground"
          trackClassName={
            selectionMode ? "border-accent/45 bg-accent/20" : "border-foreground/10 bg-overlay-soft/35"
          }
        />
      </label>
    </div>
  );
}
