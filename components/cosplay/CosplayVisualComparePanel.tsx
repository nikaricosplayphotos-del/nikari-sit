"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { CosplayAnnotationStroke, CosplayComparisonImage, CosplayVisualComparison } from "@/lib/cosplay/types";
import {
  annotationsForImage,
  getComparisonImages,
  getDrawableAnnotations,
  normalizeComparisonAnnotations,
  strokeBelongsToImage
} from "@/lib/cosplay/visualComparison";
import {
  deleteCosplayVisualComparisonAction,
  upsertCosplayVisualComparisonAction
} from "@/services/cosplayActions";
import { ImageAnnotationCanvas } from "@/components/cosplay/ImageAnnotationCanvas";
import { CosplayVisualCompareView } from "@/components/cosplay/CosplayVisualCompareView";
import { uploadCosplayFile } from "@/components/cosplay/cosplayUpload";
import { cosplayButtonClass, cosplayInputClass, cosplayPanelClass, cosplayTabButtonClass } from "@/components/cosplay/cosplayUi";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type DraftComparison = {
  id?: string;
  name: string;
  slots: (CosplayComparisonImage | null)[];
  annotations: CosplayAnnotationStroke[];
};

const emptyDraft = (): DraftComparison => ({
  name: "",
  slots: [null, null],
  annotations: []
});

function slotsToImages(slots: (CosplayComparisonImage | null)[]) {
  return slots.filter((slot): slot is CosplayComparisonImage => slot !== null);
}

function imagesToSlots(images: CosplayComparisonImage[]) {
  if (images.length === 0) return [null, null];
  return [...images, null];
}

function ensureTrailingAddSlot(slots: (CosplayComparisonImage | null)[]) {
  if (slots.length === 0) return [null, null];
  if (slots.every((slot) => slot !== null)) return [...slots, null];
  return slots;
}

function draftFromComparison(item: CosplayVisualComparison): DraftComparison {
  const images = getComparisonImages(item);

  return {
    id: item.id,
    name: item.name ?? "",
    slots: imagesToSlots(images),
    annotations: normalizeComparisonAnnotations(getDrawableAnnotations(item.annotations ?? []), images)
  };
}

function compareGridClass(imageCount: number) {
  if (imageCount <= 2) return "grid-cols-1 sm:grid-cols-2";
  if (imageCount <= 4) return "grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
}

type CompareImagePreviewProps = {
  image: CosplayComparisonImage;
  index: number;
  uploading?: boolean;
  annotations: CosplayAnnotationStroke[];
  onRemove: () => void;
};

function CompareImagePreview({ image, index, uploading, annotations, onRemove }: CompareImagePreviewProps) {
  const noteCount = annotations.filter((stroke) => stroke.note?.trim() || stroke.text?.trim()).length;
  const markCount = annotations.length;

  return (
    <div className="group relative min-w-0">
      <div
        className={[
          "relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-foreground/10 bg-black/30",
          uploading ? "opacity-60" : ""
        ].join(" ")}
      >
        <ImageAnnotationCanvas
          embedded
          hideToolbar
          interactive={false}
          imageUrl={image.url}
          annotations={annotations}
          onChange={() => undefined}
        />
        {markCount > 0 ? (
          <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-md bg-black/70 px-2 py-1 text-xs text-foreground/80">
            {markCount} marcação{markCount === 1 ? "" : "ões"}
            {noteCount > 0 ? ` · ${noteCount} anotação${noteCount === 1 ? "" : "ões"}` : ""}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="truncate text-sm text-foreground/60">{image.label ?? `Imagem ${index + 1}`}</p>
        <button
          type="button"
          className="shrink-0 text-xs text-foreground/35 opacity-0 transition hover:text-error group-hover:opacity-100"
          onClick={onRemove}
        >
          Remover
        </button>
      </div>
    </div>
  );
}

function AddImageTile({
  disabled,
  uploading,
  onClick
}: {
  disabled?: boolean;
  uploading?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-foreground/15 bg-black/15 text-[#ffb7d5]/70 transition hover:border-[#ffb7d5]/35 hover:bg-[#ffb7d5]/5 hover:text-[#ffb7d5] disabled:opacity-50"
    >
      {uploading ? (
        <span className="text-sm">Enviando...</span>
      ) : (
        <>
          <span className="text-3xl leading-none">+</span>
          <span className="text-sm">Adicionar imagem</span>
        </>
      )}
    </button>
  );
}

type CosplayVisualComparePanelProps = {
  projectId: string;
  comparisons: CosplayVisualComparison[];
};

export function CosplayVisualComparePanel({ projectId, comparisons }: CosplayVisualComparePanelProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftComparison>(emptyDraft);
  const [uploadingSlots, setUploadingSlots] = useState<Set<number>>(() => new Set());
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetSlotIndexRef = useRef<number>(0);

  const draftImages = useMemo(() => slotsToImages(draft.slots), [draft.slots]);

  const sortedComparisons = useMemo(
    () =>
      [...comparisons].sort(
        (a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime()
      ),
    [comparisons]
  );

  const canSaveComparison = draftImages.length > 0;

  function openSlotPicker(slotIndex: number) {
    if (uploadingSlots.has(slotIndex)) return;
    targetSlotIndexRef.current = slotIndex;
    fileInputRef.current?.click();
  }

  async function handleFileSelect(file: File, input: HTMLInputElement | null) {
    const slotIndex = targetSlotIndexRef.current;
    setUploadError(null);
    setUploadingSlots((current) => new Set(current).add(slotIndex));

    try {
      const url = await uploadCosplayFile(projectId, file);
      const newImage: CosplayComparisonImage = {
        id: crypto.randomUUID(),
        url,
        label: `Imagem ${slotIndex + 1}`
      };

      setDraft((prev) => {
        const slots = [...prev.slots];
        while (slots.length <= slotIndex) slots.push(null);
        slots[slotIndex] = newImage;
        return { ...prev, slots: ensureTrailingAddSlot(slots) };
      });
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Falha no upload.");
    } finally {
      setUploadingSlots((current) => {
        const next = new Set(current);
        next.delete(slotIndex);
        return next;
      });
      if (input) input.value = "";
    }
  }

  function removeImage(imageId: string) {
    setDraft((prev) => {
      const images = slotsToImages(prev.slots).filter((image) => image.id !== imageId);

      return {
        ...prev,
        slots: imagesToSlots(images),
        annotations: prev.annotations.filter(
          (stroke) => !strokeBelongsToImage(stroke, imageId, slotsToImages(prev.slots))
        )
      };
    });
  }

  function handleSaveComparison() {
    if (!canSaveComparison) return;

    const images = slotsToImages(draft.slots);

    startTransition(async () => {
      await upsertCosplayVisualComparisonAction(projectId, {
        id: draft.id,
        name: draft.name.trim() || undefined,
        images,
        annotations: draft.annotations
      });

      if (!draft.id) {
        setDraft(emptyDraft());
        setCompareOpen(false);
      }

      router.refresh();
    });
  }

  function handleLoad(item: CosplayVisualComparison) {
    setDraft(draftFromComparison(item));
    setCompareOpen(false);
    setUploadError(null);
  }

  function handleNewComparison() {
    setDraft(emptyDraft());
    setCompareOpen(false);
    setUploadError(null);
  }

  function handleDelete(id: string) {
    setPendingDeleteId(id);
  }

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFileSelect(file, event.currentTarget);
        }}
      />

      <div className={`${cosplayPanelClass} space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground/90">Comparação visual</h2>
            <p className="text-sm text-foreground/50">
              Adicione as imagens, use Comparar todos para desenhar e anotar — como nas referências.
            </p>
          </div>
          <button
            type="button"
            className={`${cosplayTabButtonClass} bg-foreground/5 text-foreground/55 hover:bg-foreground/10`}
            onClick={handleNewComparison}
          >
            Nova comparação
          </button>
        </div>

        <label className="block space-y-1">
          <span className="text-sm text-foreground/60">Nome da comparação</span>
          <input
            className={cosplayInputClass}
            value={draft.name}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Ex.: Proposta A vs B"
          />
        </label>

        {uploadError ? <p className="text-xs text-error/90">{uploadError}</p> : null}

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">Comparação</p>
            <button
              type="button"
              className={cosplayButtonClass}
              disabled={draftImages.length === 0}
              onClick={() => setCompareOpen(true)}
            >
              Comparar todos{draftImages.length ? ` (${draftImages.length})` : ""}
            </button>
          </div>

          <div className={`grid gap-4 ${compareGridClass(draftImages.length)}`}>
            {draft.slots.map((slot, index) =>
              slot ? (
                <CompareImagePreview
                  key={slot.id}
                  image={slot}
                  index={index}
                  uploading={uploadingSlots.has(index)}
                  annotations={annotationsForImage(draft.annotations, slot.id, draftImages)}
                  onRemove={() => removeImage(slot.id)}
                />
              ) : (
                <div key={`add-${index}`} className="min-w-0">
                  <AddImageTile
                    disabled={uploadingSlots.has(index)}
                    uploading={uploadingSlots.has(index)}
                    onClick={() => openSlotPicker(index)}
                  />
                </div>
              )
            )}
          </div>
        </div>

        <div className="flex justify-end border-t border-foreground/8 pt-4">
          <button
            type="button"
            className={cosplayButtonClass}
            disabled={!canSaveComparison || isPending || uploadingSlots.size > 0}
            onClick={handleSaveComparison}
          >
            {isPending ? "Salvando..." : draft.id ? "Atualizar comparação" : "Salvar comparação"}
          </button>
        </div>
      </div>

      {compareOpen && draftImages.length > 0 ? (
        <CosplayVisualCompareView
          images={draftImages}
          annotations={draft.annotations}
          comparisonName={draft.name}
          onAnnotationsChange={(annotations) => setDraft((prev) => ({ ...prev, annotations }))}
          onClose={() => setCompareOpen(false)}
        />
      ) : null}

      <div className={`${cosplayPanelClass} space-y-3`}>
        <h3 className="text-base font-semibold text-foreground/90">Comparações salvas</h3>
        {sortedComparisons.length === 0 ? (
          <p className="text-sm text-foreground/45">Nenhuma comparação registrada ainda.</p>
        ) : (
          <ul className="space-y-2">
            {sortedComparisons.map((item) => {
              const images = getComparisonImages(item);
              const isActive = draft.id === item.id;
              const noteCount = getDrawableAnnotations(item.annotations ?? []).filter(
                (stroke) => stroke.note?.trim() || stroke.text?.trim()
              ).length;

              return (
                <li
                  key={item.id}
                  className={[
                    "rounded-lg border p-3",
                    isActive ? "border-[#ffb7d5]/50 bg-[#ffb7d5]/5" : "border-foreground/10 bg-black/20"
                  ].join(" ")}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground/90">{item.name || "Comparação visual"}</p>
                      <p className="text-xs text-foreground/45">
                        {new Date(item.updated_at ?? item.created_at).toLocaleString("pt-BR")} · {images.length}{" "}
                        imagem{images.length === 1 ? "" : "ns"}
                        {noteCount > 0 ? ` · ${noteCount} anotação${noteCount === 1 ? "" : "ões"}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={`${cosplayTabButtonClass} bg-foreground/5 text-foreground/55 hover:bg-foreground/10`}
                        onClick={() => handleLoad(item)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className={`${cosplayTabButtonClass} bg-foreground/5 text-foreground/55 hover:bg-foreground/10`}
                        disabled={isPending}
                        onClick={() => handleDelete(item.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>

                  {images.length > 0 ? (
                    <div className={`mt-3 grid gap-2 ${compareGridClass(images.length)}`}>
                      {images.map((image) => (
                        <div
                          key={image.id}
                          className="relative aspect-[3/4] overflow-hidden rounded-lg border border-foreground/10 bg-black/30"
                        >
                          <Image src={image.url} alt="" fill className="object-contain p-1" sizes="160px" />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={pendingDeleteId != null}
        tone="danger"
        title="Excluir comparação"
        description="Excluir esta comparação salva?"
        confirmLabel="Excluir"
        isPending={isPending}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (!pendingDeleteId) return;
          startTransition(async () => {
            await deleteCosplayVisualComparisonAction(projectId, pendingDeleteId);
            if (draft.id === pendingDeleteId) {
              handleNewComparison();
            }
            setPendingDeleteId(null);
            router.refresh();
          });
        }}
      />
    </div>
  );
}
