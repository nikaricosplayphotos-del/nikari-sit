"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CosplayAnnotationStroke, CosplayComparisonImage } from "@/lib/cosplay/types";
import { annotationsForImage, mergeImageAnnotations } from "@/lib/cosplay/visualComparison";
import {
  AnnotationToolbar,
  getAnnotationStrokeLabel,
  ImageAnnotationCanvas,
  type AnnotationTool
} from "@/components/cosplay/ImageAnnotationCanvas";
import { cosplayInputClass } from "@/components/cosplay/cosplayUi";

type CosplayVisualCompareViewProps = {
  images: CosplayComparisonImage[];
  annotations: CosplayAnnotationStroke[];
  comparisonName?: string;
  onAnnotationsChange: (annotations: CosplayAnnotationStroke[]) => void;
  onClose: () => void;
};

function compareColumnClass(count: number) {
  if (count <= 2) return "grid-cols-1 sm:grid-cols-2";
  if (count <= 4) return "grid-cols-2 lg:grid-cols-4";
  if (count <= 6) return "grid-cols-2 md:grid-cols-3 xl:grid-cols-6";
  return "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
}

type CompareAnnotateCardProps = {
  image: CosplayComparisonImage;
  index: number;
  active: boolean;
  annotations: CosplayAnnotationStroke[];
  tool: AnnotationTool;
  color: string;
  onSelect: () => void;
  onImageAnnotationsChange: (next: CosplayAnnotationStroke[]) => void;
  onStrokeAdded?: (stroke: CosplayAnnotationStroke) => void;
};

const CompareAnnotateCard = memo(function CompareAnnotateCard({
  image,
  index,
  active,
  annotations,
  tool,
  color,
  onSelect,
  onImageAnnotationsChange,
  onStrokeAdded
}: CompareAnnotateCardProps) {
  const noteCount = annotations.filter((stroke) => stroke.note?.trim() || stroke.text?.trim()).length;

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-foreground/10 bg-black/30">
      <div
        role={active ? undefined : "button"}
        tabIndex={active ? undefined : 0}
        onClick={active ? undefined : onSelect}
        onKeyDown={
          active
            ? undefined
            : (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect();
                }
              }
        }
        className={[
          "relative min-h-0 flex-1 overflow-hidden bg-black/40",
          active ? "ring-2 ring-inset ring-[#ffb7d5]/50" : "cursor-pointer hover:ring-1 hover:ring-inset hover:ring-foreground/20"
        ].join(" ")}
      >
        <ImageAnnotationCanvas
          embedded
          hideToolbar
          interactive={active}
          imageUrl={image.url}
          annotations={annotations}
          tool={tool}
          color={color}
          onChange={onImageAnnotationsChange}
          onStrokeAdded={active ? onStrokeAdded : undefined}
        />
        {active ? (
          <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-md bg-[#ffb7d5]/90 px-2 py-0.5 text-[10px] font-medium text-black">
            Anotando
          </span>
        ) : noteCount > 0 ? (
          <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-md bg-black/70 px-2 py-0.5 text-[10px] text-foreground/80">
            {noteCount} anotação{noteCount === 1 ? "" : "ões"}
          </span>
        ) : null}
      </div>
      <div className="shrink-0 border-t border-foreground/10 p-2">
        <p className="truncate text-xs font-medium text-foreground/90">{image.label ?? `Imagem ${index + 1}`}</p>
        {!active ? <p className="text-[10px] text-foreground/40">Clique para anotar</p> : null}
      </div>
    </div>
  );
});

type AnnotationNotesPanelProps = {
  annotations: CosplayAnnotationStroke[];
  pendingStrokeId: string | null;
  onUpdateNote: (strokeId: string, note: string) => void;
  onRemoveStroke: (strokeId: string) => void;
  onFinishPending: () => void;
};

function AnnotationNotesPanel({
  annotations,
  pendingStrokeId,
  onUpdateNote,
  onRemoveStroke,
  onFinishPending
}: AnnotationNotesPanelProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-foreground/10 bg-black/40 lg:w-72 lg:border-l lg:border-t-0">
      <div className="border-b border-foreground/10 px-3 py-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-foreground/45">Anotações</p>
        <p className="text-[11px] text-foreground/35">{annotations.length} parte{annotations.length === 1 ? "" : "s"} marcada{annotations.length === 1 ? "" : "s"}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {annotations.length === 0 ? (
          <p className="text-xs text-foreground/40">Desenhe na imagem selecionada e descreva cada parte aqui.</p>
        ) : (
          <ul className="space-y-2">
            {annotations.map((stroke, index) => {
              const isPending = stroke.id === pendingStrokeId;
              const value = stroke.note ?? stroke.text ?? "";

              return (
                <li key={stroke.id} className="rounded-lg border border-foreground/8 bg-black/25 p-2">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#ffb7d5]/80">
                      Parte {index + 1} · {getAnnotationStrokeLabel(stroke)}
                    </span>
                    <button
                      type="button"
                      className="text-[10px] text-foreground/35 hover:text-error"
                      onClick={() => onRemoveStroke(stroke.id)}
                    >
                      Excluir
                    </button>
                  </div>
                  <input
                    className={`${cosplayInputClass} text-xs`}
                    placeholder='Ex.: "Manga diferente da referência"'
                    value={value}
                    onChange={(event) => onUpdateNote(stroke.id, event.target.value)}
                    ref={(element) => {
                      if (isPending && element && document.activeElement !== element) {
                        element.focus({ preventScroll: true });
                      }
                    }}
                    onBlur={() => {
                      if (isPending) onFinishPending();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        onFinishPending();
                      }
                    }}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}

export function CosplayVisualCompareView({
  images,
  annotations,
  comparisonName,
  onAnnotationsChange,
  onClose
}: CosplayVisualCompareViewProps) {
  const [localAnnotations, setLocalAnnotations] = useState(annotations);
  const [activeImageId, setActiveImageId] = useState<string | null>(images[0]?.id ?? null);
  const [annotationTool, setAnnotationTool] = useState<AnnotationTool>("freehand");
  const [annotationColor, setAnnotationColor] = useState("#ffffff");
  const [pendingNoteStrokeId, setPendingNoteStrokeId] = useState<string | null>(null);
  const localAnnotationsRef = useRef(localAnnotations);
  localAnnotationsRef.current = localAnnotations;

  function handleClose() {
    onAnnotationsChange(localAnnotationsRef.current);
    onClose();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onAnnotationsChange(localAnnotationsRef.current);
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onAnnotationsChange, onClose]);

  useEffect(() => {
    if (activeImageId && images.some((image) => image.id === activeImageId)) return;
    setActiveImageId(images[0]?.id ?? null);
  }, [activeImageId, images]);

  const activeImage = images.find((image) => image.id === activeImageId) ?? null;

  const activeAnnotations = useMemo(
    () => (activeImage ? annotationsForImage(localAnnotations, activeImage.id, images) : []),
    [activeImage, localAnnotations, images]
  );

  function updateActiveAnnotations(next: CosplayAnnotationStroke[]) {
    if (!activeImage) return;
    setLocalAnnotations((prev) => mergeImageAnnotations(prev, activeImage.id, images, next));
  }

  function handleStrokeAdded(stroke: CosplayAnnotationStroke) {
    setPendingNoteStrokeId(stroke.id);
  }

  function handleUpdateStrokeNote(strokeId: string, note: string) {
    if (!activeImage) return;

    setLocalAnnotations((prev) => {
      const imageAnnotations = annotationsForImage(prev, activeImage.id, images).map((stroke) =>
        stroke.id === strokeId ? { ...stroke, note: note.trim() || undefined } : stroke
      );
      return mergeImageAnnotations(prev, activeImage.id, images, imageAnnotations);
    });
  }

  function handleRemoveStroke(strokeId: string) {
    updateActiveAnnotations(activeAnnotations.filter((stroke) => stroke.id !== strokeId));
    if (pendingNoteStrokeId === strokeId) setPendingNoteStrokeId(null);
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[215] flex flex-col bg-black/94 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Comparar imagens e anotar"
    >
      <div className="mb-3 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffb7d5]/75">Comparar todos</p>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {comparisonName?.trim() || "Comparação visual"} · {images.length} imagem{images.length === 1 ? "" : "ns"}
          </h3>
          <p className="mt-1 text-xs text-foreground/45">
            Selecione uma imagem, desenhe na roupa e descreva cada parte marcada.
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="rounded-full border border-foreground/15 bg-black/50 px-3 py-1.5 text-sm text-foreground/80 transition hover:border-[#ffb7d5]/45 hover:text-white"
        >
          Fechar
        </button>
      </div>

      <div className="mb-3 shrink-0 rounded-xl border border-foreground/10 bg-black/35 p-3">
        <p className="mb-2 text-xs text-foreground/55">
          Ferramentas
          {activeImage ? (
            <>
              {" "}
              · <span className="text-[#ffb7d5]/90">{activeImage.label ?? "imagem selecionada"}</span>
            </>
          ) : (
            " · selecione uma imagem abaixo"
          )}
        </p>
        <AnnotationToolbar
          tool={annotationTool}
          onToolChange={setAnnotationTool}
          color={annotationColor}
          onColorChange={setAnnotationColor}
          onClearAll={() => activeImage && updateActiveAnnotations([])}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className={`grid min-h-0 flex-1 auto-rows-fr gap-3 ${compareColumnClass(images.length)}`}>
          {images.map((image, index) => (
            <CompareAnnotateCard
              key={image.id}
              image={image}
              index={index}
              active={activeImageId === image.id}
              annotations={annotationsForImage(localAnnotations, image.id, images)}
              tool={annotationTool}
              color={annotationColor}
              onSelect={() => {
                setActiveImageId(image.id);
                setPendingNoteStrokeId(null);
              }}
              onImageAnnotationsChange={(next) =>
                setLocalAnnotations((prev) => mergeImageAnnotations(prev, image.id, images, next))
              }
              onStrokeAdded={activeImageId === image.id ? handleStrokeAdded : undefined}
            />
          ))}
        </div>

        {activeImage ? (
          <AnnotationNotesPanel
            annotations={activeAnnotations}
            pendingStrokeId={pendingNoteStrokeId}
            onUpdateNote={handleUpdateStrokeNote}
            onRemoveStroke={handleRemoveStroke}
            onFinishPending={() => setPendingNoteStrokeId(null)}
          />
        ) : null}
      </div>
    </div>,
    document.body
  );
}
