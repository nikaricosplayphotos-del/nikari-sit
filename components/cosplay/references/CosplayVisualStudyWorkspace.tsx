"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type TransitionStartFunction } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, LayoutGrid, Save } from "lucide-react";
import { DEFAULT_COMPARISON_SETTINGS, parseComparisonSettings } from "@/lib/cosplay/comparisonSettings";
import type {
  CosplayAnnotationStroke,
  CosplayComparisonImage,
  CosplayComparisonSettings,
  CosplayImageViewportState,
  CosplayReference,
  CosplayVisualComparison,
  VisualStudyLayoutMode
} from "@/lib/cosplay/types";
import {
  annotationsForImage,
  getComparisonImages,
  getDrawableAnnotations,
  mergeImageAnnotations,
  normalizeAnnotationStrokes,
  normalizeComparisonAnnotations
} from "@/lib/cosplay/visualComparison";
import { DEFAULT_IMAGE_VIEWPORT, getImageViewport } from "@/lib/cosplay/imageViewport";
import {
  layoutGridClass,
  referencesToStudyImages,
  studyWarning,
  VISUAL_STUDY_LAYOUTS,
  VISUAL_STUDY_MAX_REFERENCES,
  DEFAULT_PIN_COLOR
} from "@/lib/cosplay/visualStudy";
import { upsertCosplayVisualComparisonAction } from "@/services/cosplayActions";
import { popAnnotationUndoSnapshot, pushAnnotationUndoSnapshot } from "@/lib/cosplay/annotationHistory";
import { type ImageAnnotationCanvasHandle, type VisualStudyTool } from "../ImageAnnotationCanvas";
import { VisualStudyImagePanel } from "./VisualStudyImagePanel";
import { VisualStudyPinsSidebar } from "./VisualStudyPinsSidebar";
import { VisualStudySaveNameDialog } from "./VisualStudySaveNameDialog";
import { useSpaceKeyHeld } from "./useSpaceKeyHeld";

type VisualStudyDraft = {
  id?: string;
  name: string;
  images: CosplayComparisonImage[];
  annotations: CosplayAnnotationStroke[];
  settings: CosplayComparisonSettings;
};

function draftFromStudy(item: CosplayVisualComparison): VisualStudyDraft {
  const images = getComparisonImages(item);
  const settings = parseComparisonSettings(item.settings);
  const annotations = normalizeComparisonAnnotations(
    normalizeAnnotationStrokes(getDrawableAnnotations(item.annotations ?? [])),
    images
  );

  return {
    id: item.id,
    name: item.name ?? "",
    images,
    annotations,
    settings: { ...settings, inspectionMode: false }
  };
}

function draftFromReferences(references: CosplayReference[]): VisualStudyDraft {
  const images = referencesToStudyImages(references.slice(0, VISUAL_STUDY_MAX_REFERENCES));
  const settings: CosplayComparisonSettings = {
    ...DEFAULT_COMPARISON_SETTINGS,
    referenceIds: images.map((image) => image.id),
    layoutMode: images.length <= 1 ? "single" : images.length === 2 ? "side-by-side" : "grid",
    inspectionMode: false
  };

  return {
    name: "",
    images,
    annotations: [],
    settings
  };
}

type CosplayVisualStudyWorkspaceProps = {
  projectId: string;
  references: CosplayReference[];
  study?: CosplayVisualComparison | null;
  isPending: boolean;
  startTransition: TransitionStartFunction;
  onClose: () => void;
  onStudySaved?: (study: CosplayVisualComparison) => void;
};

export function CosplayVisualStudyWorkspace({
  projectId,
  references,
  study,
  isPending,
  startTransition,
  onClose,
  onStudySaved
}: CosplayVisualStudyWorkspaceProps) {
  const [draft, setDraft] = useState<VisualStudyDraft>(() =>
    study ? draftFromStudy(study) : draftFromReferences(references)
  );
  const [tool, setTool] = useState<VisualStudyTool>(null);
  const [color, setColor] = useState("#ff4d8d");
  const [pinColor, setPinColor] = useState<string>(DEFAULT_PIN_COLOR);
  const [lineWidth, setLineWidth] = useState(3);
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [highlightedPinId, setHighlightedPinId] = useState<string | null>(null);
  const [hoveredImageId, setHoveredImageId] = useState<string | null>(null);
  const [focusedImageId, setFocusedImageId] = useState<string | null>(null);
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [pinsSidebarOpen, setPinsSidebarOpen] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const canvasHandlesRef = useRef<Map<string, ImageAnnotationCanvasHandle>>(new Map());
  const panelRefsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const undoStackRef = useRef<CosplayAnnotationStroke[][]>([]);
  const layoutMenuRef = useRef<HTMLDivElement>(null);
  const pinMoveUndoRef = useRef<CosplayAnnotationStroke[] | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const toolClearPendingRef = useRef(false);
  const { spaceHeld, spaceHeldRef } = useSpaceKeyHeld();

  const deselectTool = useCallback((options?: { suppressClearPending?: boolean }) => {
    for (const handle of canvasHandlesRef.current.values()) {
      handle.cancelInteraction();
    }
    setTool(null);
    if (!options?.suppressClearPending) {
      toolClearPendingRef.current = true;
    }
  }, []);

  const consumeToolClearPending = useCallback(() => {
    if (!toolClearPendingRef.current) return false;
    toolClearPendingRef.current = false;
    return true;
  }, []);

  const pushUndoSnapshot = useCallback((snapshot: CosplayAnnotationStroke[]) => {
    pushAnnotationUndoSnapshot(undoStackRef.current, snapshot);
  }, []);

  const undoAnnotations = useCallback(() => {
    const previous = popAnnotationUndoSnapshot(undoStackRef.current);
    if (!previous) return;

    for (const handle of canvasHandlesRef.current.values()) {
      handle.cancelInteraction();
    }

    setEditingPinId(null);
    setDraft((prev) => ({ ...prev, annotations: previous }));
  }, []);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!spaceHeld) return;
    deselectTool({ suppressClearPending: true });
    setEditingPinId(null);
  }, [spaceHeld, deselectTool]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setPinsSidebarOpen(false);
    }
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z" || event.shiftKey) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;

      event.preventDefault();
      undoAnnotations();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undoAnnotations]);

  useEffect(() => {
    if (!layoutMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (layoutMenuRef.current?.contains(event.target as Node)) return;
      setLayoutMenuOpen(false);
    }

    window.addEventListener("mousedown", handlePointerDown);
    return () => window.removeEventListener("mousedown", handlePointerDown);
  }, [layoutMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      if (highlightTimerRef.current != null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      for (const handle of canvasHandlesRef.current.values()) {
        handle.cancelInteraction();
      }
      canvasHandlesRef.current.clear();
    };
  }, []);

  const activeImageId = hoveredImageId ?? focusedImageId ?? draft.images[0]?.id ?? "";
  const overlaysVisible =
    draft.settings.drawingsVisible !== false && draft.settings.annotationsVisible !== false;
  const layoutMode = draft.settings.layoutMode ?? "side-by-side";
  const warning = studyWarning(draft.images.length);

  const layoutClass = useMemo(
    () => layoutGridClass(layoutMode, draft.images.length),
    [layoutMode, draft.images.length]
  );

  const registerCanvas = useCallback((imageId: string, handle: ImageAnnotationCanvasHandle | null) => {
    if (handle) canvasHandlesRef.current.set(imageId, handle);
    else canvasHandlesRef.current.delete(imageId);
  }, []);

  const registerPanelRef = useCallback((imageId: string, element: HTMLDivElement | null) => {
    if (element) panelRefsRef.current.set(imageId, element);
    else panelRefsRef.current.delete(imageId);
  }, []);

  const updateSettings = useCallback((patch: Partial<CosplayComparisonSettings>) => {
    setDraft((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const handleImageAnnotationsChange = useCallback(
    (imageId: string, imageStrokes: CosplayAnnotationStroke[]) => {
      setDraft((prev) => {
        pushUndoSnapshot(prev.annotations);
        return {
          ...prev,
          annotations: mergeImageAnnotations(prev.annotations, imageId, prev.images, imageStrokes)
        };
      });
    },
    [pushUndoSnapshot]
  );

  const updateImageViewport = useCallback((imageId: string, viewport: CosplayImageViewportState) => {
    setDraft((prev) => {
      const viewports = { ...(prev.settings.viewports ?? {}) };

      if (prev.settings.syncNavigation) {
        for (const image of prev.images) {
          viewports[image.id] = viewport;
        }
      } else {
        viewports[imageId] = viewport;
      }

      return {
        ...prev,
        settings: { ...prev.settings, viewports }
      };
    });
  }, []);

  const resetImageViewport = useCallback(
    (imageId: string) => {
      updateImageViewport(imageId, DEFAULT_IMAGE_VIEWPORT);
    },
    [updateImageViewport]
  );

  const toggleOverlays = useCallback(() => {
    const next = !overlaysVisible;
    updateSettings({ drawingsVisible: next, annotationsVisible: next });
  }, [overlaysVisible, updateSettings]);

  const flashPin = useCallback((strokeId: string) => {
    setHighlightedPinId(strokeId);
    if (highlightTimerRef.current != null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedPinId((current) => (current === strokeId ? null : current));
      highlightTimerRef.current = null;
    }, 2200);
  }, []);

  const locatePin = useCallback(
    (strokeId: string, imageId: string) => {
      deselectTool();
      setFocusedImageId(imageId);
      setHoveredImageId(null);
      flashPin(strokeId);

      requestAnimationFrame(() => {
        const panel = panelRefsRef.current.get(imageId);
        panel?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
      });
    },
    [deselectTool, flashPin]
  );

  const openPinEditor = useCallback((stroke: CosplayAnnotationStroke) => {
    setEditingPinId(stroke.id);
  }, []);

  const handlePinCreate = useCallback(
    (stroke: CosplayAnnotationStroke, imageId: string) => {
      const pin: CosplayAnnotationStroke = {
        ...stroke,
        imageId,
        color: stroke.color || pinColor
      };

      setDraft((prev) => {
        pushUndoSnapshot(prev.annotations);
        const forImage = annotationsForImage(prev.annotations, imageId, prev.images);
        return {
          ...prev,
          annotations: mergeImageAnnotations(prev.annotations, imageId, prev.images, [...forImage, pin])
        };
      });
      setEditingPinId(stroke.id);
    },
    [pinColor, pushUndoSnapshot]
  );

  const updatePin = useCallback(
    (strokeId: string, patch: Partial<CosplayAnnotationStroke>) => {
      setDraft((prev) => {
        pushUndoSnapshot(prev.annotations);
        return {
          ...prev,
          annotations: prev.annotations.map((stroke) =>
            stroke.id === strokeId ? { ...stroke, ...patch } : stroke
          )
        };
      });
      if (patch.color) {
        setPinColor(patch.color);
      }
    },
    [pushUndoSnapshot]
  );

  const deletePin = useCallback(
    (strokeId: string) => {
      setDraft((prev) => {
        pushUndoSnapshot(prev.annotations);
        return {
          ...prev,
          annotations: prev.annotations.filter((stroke) => stroke.id !== strokeId)
        };
      });
      setEditingPinId((current) => (current === strokeId ? null : current));
    },
    [pushUndoSnapshot]
  );

  const movePin = useCallback((strokeId: string, x: number, y: number) => {
    setDraft((prev) => ({
      ...prev,
      annotations: prev.annotations.map((stroke) =>
        stroke.id === strokeId ? { ...stroke, points: [x, y] } : stroke
      )
    }));
  }, []);

  const startPinMove = useCallback((strokeId: string) => {
    setDraft((prev) => {
      pinMoveUndoRef.current = prev.annotations;
      return prev;
    });
    void strokeId;
  }, []);

  const commitPinMove = useCallback(
    (strokeId: string) => {
      if (pinMoveUndoRef.current) {
        pushUndoSnapshot(pinMoveUndoRef.current);
        pinMoveUndoRef.current = null;
      }
      void strokeId;
    },
    [pushUndoSnapshot]
  );

  function clearCanvasForImage(imageId: string) {
    if (!imageId) return;

    setDraft((prev) => {
      pushUndoSnapshot(prev.annotations);
      const forImage = annotationsForImage(prev.annotations, imageId, prev.images);
      const removeIds = new Set(forImage.map((stroke) => stroke.id));

      return {
        ...prev,
        annotations: prev.annotations.filter((stroke) => !removeIds.has(stroke.id))
      };
    });
    setEditingPinId(null);
  }

  function handleSaveRequest() {
    if (draft.images.length === 0) return;

    for (const handle of canvasHandlesRef.current.values()) {
      handle.cancelInteraction();
    }

    deselectTool();
    setSaveError(null);
    setSaveDialogOpen(true);
  }

  function handleSaveConfirm(name: string) {
    startTransition(async () => {
      setSaveError(null);

      try {
        const saved = await upsertCosplayVisualComparisonAction(projectId, {
          id: draft.id,
          name,
          images: draft.images,
          annotations: draft.annotations,
          settings: {
            ...draft.settings,
            referenceIds: draft.images.map((image) => image.id),
            inspectionMode: false
          }
        });
        setDraft((prev) => ({ ...prev, id: saved.id, name: saved.name ?? name }));
        onStudySaved?.(saved);
        setSaveDialogOpen(false);
        onClose();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Não foi possível salvar o estudo visual.";
        setSaveError(message);
      }
    });
  }

  function handleClose() {
    for (const handle of canvasHandlesRef.current.values()) {
      handle.cancelInteraction();
    }
    onClose();
  }

  if (!mounted) return null;

  const content = (
    <div className="fixed inset-0 z-[120] flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-[var(--photo-mat)] text-foreground">
      <header className="relative z-[250] flex shrink-0 flex-wrap items-center gap-2 border-b border-foreground/8 bg-[color-mix(in_srgb,var(--surface-elevated)_95%,transparent)] px-3 py-2.5 backdrop-blur-md max-sm:flex-col max-sm:items-stretch sm:flex-nowrap sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={handleClose}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-foreground/60 transition hover:bg-foreground/8 hover:text-foreground/90 max-sm:min-h-11 max-sm:self-start"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          Voltar
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground/85">
            {draft.name.trim() || "Estudo visual sem título"}
          </p>
          <p className="text-[10px] text-foreground/35">
            {draft.id ? "Edição de estudo salvo" : "Novo estudo · o nome será definido ao salvar"}
          </p>
        </div>

        <div className="relative z-[260] max-sm:w-full sm:shrink-0" ref={layoutMenuRef}>
          <button
            type="button"
            aria-label="Layout"
            aria-expanded={layoutMenuOpen}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => {
              deselectTool();
              setLayoutMenuOpen((open) => !open);
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-foreground/10 bg-foreground/[0.03] text-foreground/50 transition hover:border-foreground/20 hover:text-foreground/80"
          >
            <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {layoutMenuOpen ? (
            <div className="absolute right-0 top-full z-[270] mt-1.5 min-w-[10rem] rounded-xl border border-foreground/10 bg-[color-mix(in_srgb,var(--surface-elevated)_98%,transparent)] p-1 shadow-2xl backdrop-blur-md">
              {VISUAL_STUDY_LAYOUTS.map((layout) => (
                <button
                  key={layout.id}
                  type="button"
                  title={layout.hint}
                  onClick={() => {
                    deselectTool();
                    updateSettings({ layoutMode: layout.id as VisualStudyLayoutMode });
                    setLayoutMenuOpen(false);
                  }}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-xs ${
                    layoutMode === layout.id
                      ? "bg-[#ffb7d5]/15 text-[#ffd6e7]"
                      : "text-foreground/60 hover:bg-foreground/8 hover:text-foreground/85"
                  }`}
                >
                  {layout.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col items-end gap-1 max-sm:w-full max-sm:items-stretch">
          <button
            type="button"
            disabled={draft.images.length === 0 || isPending}
            onClick={() => {
              deselectTool();
              handleSaveRequest();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#ffb7d5]/50 bg-[#ffb7d5]/20 px-3.5 py-1.5 text-xs font-medium text-[#ffd6e7] transition hover:bg-[#ffb7d5]/30 disabled:cursor-not-allowed disabled:opacity-40 max-sm:min-h-11 max-sm:w-full"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
            {isPending ? "Salvando…" : "Salvar estudo"}
          </button>
          {saveError ? <p className="max-w-[14rem] text-right text-[10px] text-error/90">{saveError}</p> : null}
        </div>
      </header>

      <main className="relative z-0 flex min-h-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">
        {warning.message ? (
          <p
            className={`mb-3 shrink-0 rounded-lg px-3 py-2 text-xs ${
              warning.level === "warn"
                ? "border border-warning/30 bg-warning/10 text-warning/90"
                : "border border-[#ffb7d5]/20 bg-[#ffb7d5]/8 text-[#ffd6e7]/80"
            }`}
          >
            {warning.message}
          </p>
        ) : null}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div
            className={`min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto ${layoutClass} ${
              draft.images.length <= 1 ? "min-h-[min(80vh,40rem)]" : ""
            }`}
          >
            {draft.images.map((image, index) => (
              <VisualStudyImagePanel
                key={image.id}
                image={image}
                index={index}
                images={draft.images}
                imageCount={draft.images.length}
                annotations={draft.annotations}
                overlaysVisible={overlaysVisible}
                tool={tool}
                color={color}
                onColorChange={setColor}
                pinColor={pinColor}
                onPinColorChange={setPinColor}
                lineWidth={lineWidth}
                onLineWidthChange={setLineWidth}
                layoutMode={layoutMode}
                viewport={getImageViewport(draft.settings.viewports, image.id)}
                onViewportChange={(viewport) => updateImageViewport(image.id, viewport)}
                spaceHeld={spaceHeld}
                spaceHeldRef={spaceHeldRef}
                isActive={activeImageId === image.id}
                isHovered={hoveredImageId === image.id}
                highlightedPinId={highlightedPinId}
                editingPinId={editingPinId}
                panelRef={(element) => registerPanelRef(image.id, element)}
                onHover={setHoveredImageId}
                onFocus={() => setFocusedImageId(image.id)}
                onToolChange={setTool}
                onDeselectTool={deselectTool}
                consumeToolClearPending={consumeToolClearPending}
                onToggleOverlays={toggleOverlays}
                onClearCanvas={() => clearCanvasForImage(activeImageId)}
                onResetView={() => resetImageViewport(image.id)}
                onOpenPin={openPinEditor}
                onClosePin={() => setEditingPinId(null)}
                onUpdatePin={updatePin}
                onDeletePin={deletePin}
                onMovePin={movePin}
                onMovePinStart={startPinMove}
                onMovePinComplete={commitPinMove}
                onAnnotationsChange={handleImageAnnotationsChange}
                onPinCreate={handlePinCreate}
                onRegisterCanvas={registerCanvas}
              />
            ))}
          </div>

          <VisualStudyPinsSidebar
            open={pinsSidebarOpen}
            onToggle={() => {
              deselectTool();
              setPinsSidebarOpen((open) => !open);
            }}
            annotations={draft.annotations}
            images={draft.images}
            activePinId={highlightedPinId ?? editingPinId}
            onLocatePin={locatePin}
          />
        </div>

        <p className="mt-2 shrink-0 text-center text-[10px] text-foreground/25">
          Scroll para zoom · Espaço + arrastar para mover · Ctrl+Z desfazer
        </p>
      </main>

      <VisualStudySaveNameDialog
        open={saveDialogOpen}
        initialName={draft.name.trim() || ""}
        isPending={isPending}
        error={saveError}
        onConfirm={handleSaveConfirm}
        onClose={() => {
          if (isPending) return;
          setSaveDialogOpen(false);
          setSaveError(null);
        }}
      />
    </div>
  );

  return createPortal(content, document.body);
}
