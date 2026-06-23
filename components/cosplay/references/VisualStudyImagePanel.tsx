"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { CosplayAnnotationStroke, CosplayComparisonImage, CosplayImageViewportState } from "@/lib/cosplay/types";
import { DEFAULT_IMAGE_VIEWPORT, viewportTransformStyle } from "@/lib/cosplay/imageViewport";
import type { ImageSurfaceSize } from "@/lib/cosplay/imageSurfaceCoords";
import { layoutPanelFrameClass, nextPinNumber } from "@/lib/cosplay/visualStudy";
import { annotationsForImage, filterVisibleStrokes } from "@/lib/cosplay/visualComparison";
import { ImageAnnotationCanvas, type AnnotationTool, type ImageAnnotationCanvasHandle, type VisualStudyTool } from "../ImageAnnotationCanvas";
import { VisualStudyFloatingToolbar, openSystemEyedropper } from "./VisualStudyFloatingToolbar";
import { VisualStudyPinLayer } from "./VisualStudyPinLayer";
import { VisualStudyPinEditorPopover } from "./VisualStudyPinEditorPopover";
import { useVisualStudyViewport } from "./useVisualStudyViewport";

type VisualStudyImagePanelProps = {
  image: CosplayComparisonImage;
  index: number;
  images: CosplayComparisonImage[];
  imageCount: number;
  annotations: CosplayAnnotationStroke[];
  overlaysVisible: boolean;
  tool: VisualStudyTool;
  color: string;
  onColorChange: (color: string) => void;
  pinColor: string;
  onPinColorChange: (color: string) => void;
  lineWidth: number;
  onLineWidthChange: (value: number) => void;
  layoutMode: "single" | "side-by-side" | "grid" | "vertical";
  viewport: CosplayImageViewportState;
  onViewportChange: (viewport: CosplayImageViewportState) => void;
  spaceHeld: boolean;
  spaceHeldRef: RefObject<boolean>;
  isActive: boolean;
  isHovered: boolean;
  highlightedPinId: string | null;
  editingPinId: string | null;
  panelRef?: (element: HTMLDivElement | null) => void;
  onHover: (imageId: string | null) => void;
  onFocus: () => void;
  onToolChange: (tool: VisualStudyTool) => void;
  onDeselectTool: () => void;
  consumeToolClearPending: () => boolean;
  onToggleOverlays: () => void;
  onClearCanvas: () => void;
  onResetView: () => void;
  onOpenPin: (stroke: CosplayAnnotationStroke) => void;
  onClosePin: () => void;
  onUpdatePin: (strokeId: string, patch: Partial<CosplayAnnotationStroke>) => void;
  onDeletePin: (strokeId: string) => void;
  onMovePin: (strokeId: string, x: number, y: number) => void;
  onMovePinStart: (strokeId: string) => void;
  onMovePinComplete: (strokeId: string) => void;
  onAnnotationsChange: (imageId: string, strokes: CosplayAnnotationStroke[]) => void;
  onPinCreate: (stroke: CosplayAnnotationStroke, imageId: string) => void;
  onRegisterCanvas: (imageId: string, handle: ImageAnnotationCanvasHandle | null) => void;
};

export function VisualStudyImagePanel({
  image,
  index,
  images,
  imageCount,
  annotations,
  overlaysVisible,
  tool,
  color,
  onColorChange,
  pinColor,
  onPinColorChange,
  lineWidth,
  onLineWidthChange,
  layoutMode,
  viewport,
  onViewportChange,
  spaceHeld,
  spaceHeldRef,
  isActive,
  isHovered,
  highlightedPinId,
  editingPinId,
  panelRef,
  onHover,
  onFocus,
  onToolChange,
  onDeselectTool,
  consumeToolClearPending,
  onToggleOverlays,
  onClearCanvas,
  onResetView,
  onOpenPin,
  onClosePin,
  onUpdatePin,
  onDeletePin,
  onMovePin,
  onMovePinStart,
  onMovePinComplete,
  onAnnotationsChange,
  onPinCreate,
  onRegisterCanvas
}: VisualStudyImagePanelProps) {
  const canvasRef = useRef<ImageAnnotationCanvasHandle>(null);
  const panelRefInternal = useRef<HTMLDivElement>(null);
  const surfaceElementRef = useRef<HTMLDivElement | null>(null);
  const [surfaceSize, setSurfaceSize] = useState<ImageSurfaceSize>({ width: 1, height: 1 });
  const [movePinId, setMovePinId] = useState<string | null>(null);
  const panEnabled = spaceHeld;
  const wheelEnabled = isHovered || isActive;
  const drawingsVisible = overlaysVisible;
  const annotationsVisible = overlaysVisible;
  const pinInteractive = isActive && !spaceHeld && editingPinId == null;
  const drawingActive = tool != null && isActive && !spaceHeld && editingPinId == null;

  const {
    viewportRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
    handleLostPointerCapture
  } = useVisualStudyViewport({
    panEnabled,
    spaceHeldRef,
    wheelEnabled,
    viewport,
    onViewportChange
  });

  const imageStrokes = annotationsForImage(annotations, image.id, images);
  const canvasAnnotations = useMemo(
    () => filterVisibleStrokes(imageStrokes, { annotationsVisible, drawingsVisible }),
    [annotationsVisible, drawingsVisible, imageStrokes]
  );
  const pinStrokes = useMemo(
    () => (annotationsVisible ? canvasAnnotations.filter((stroke) => stroke.tool === "pin") : []),
    [annotationsVisible, canvasAnnotations]
  );
  const drawingStrokes = useMemo(
    () => canvasAnnotations.filter((stroke) => stroke.tool !== "pin"),
    [canvasAnnotations]
  );
  const editingPin = useMemo(
    () => pinStrokes.find((pin) => pin.id === editingPinId) ?? null,
    [editingPinId, pinStrokes]
  );

  const getNextPinNumber = useCallback(
    () =>
      nextPinNumber(
        annotationsForImage(annotations, image.id, images).map((stroke) => ({ ...stroke, imageId: image.id })),
        image.id
      ),
    [annotations, image.id, images]
  );

  const registerCanvasRef = useCallback(
    (instance: ImageAnnotationCanvasHandle | null) => {
      canvasRef.current = instance;
      surfaceElementRef.current = instance?.getSurfaceElement() ?? null;
      if (instance) {
        setSurfaceSize(instance.getSurfaceSize());
      }
      onRegisterCanvas(image.id, instance);
    },
    [image.id, onRegisterCanvas]
  );

  const handleSurfaceSizeChange = useCallback((size: ImageSurfaceSize) => {
    setSurfaceSize(size);
    surfaceElementRef.current = canvasRef.current?.getSurfaceElement() ?? null;
  }, []);

  const updateImageAnnotations = useCallback(
    (next: CosplayAnnotationStroke[]) => {
      const existingPins = imageStrokes.filter((stroke) => stroke.tool === "pin");
      const nextDrawings = next.filter((stroke) => stroke.tool !== "pin");
      onAnnotationsChange(image.id, [...nextDrawings, ...existingPins]);
    },
    [image.id, imageStrokes, onAnnotationsChange]
  );

  const handlePinCreate = useCallback(
    (stroke: CosplayAnnotationStroke) => {
      onPinCreate({ ...stroke, color: stroke.color || pinColor }, image.id);
    },
    [image.id, onPinCreate, pinColor]
  );

  const setPanelRef = useCallback(
    (element: HTMLDivElement | null) => {
      panelRefInternal.current = element;
      panelRef?.(element);
    },
    [panelRef]
  );

  useEffect(() => {
    return () => {
      onRegisterCanvas(image.id, null);
      canvasRef.current?.cancelInteraction();
    };
  }, [image.id, onRegisterCanvas]);

  useEffect(() => {
    if (!editingPinId) {
      setMovePinId(null);
    }
  }, [editingPinId]);

  useEffect(() => {
    if (!spaceHeld) return;
    canvasRef.current?.cancelInteraction();
  }, [spaceHeld]);

  async function handleEyedropper() {
    onDeselectTool();
    const picked = await openSystemEyedropper();
    if (picked) {
      onColorChange(picked);
    }
  }

  function handleResetView() {
    onDeselectTool();
    onViewportChange(DEFAULT_IMAGE_VIEWPORT);
    onResetView();
  }

  function handleToggleOverlays() {
    onDeselectTool();
    onToggleOverlays();
  }

  function handleClearCanvas() {
    onDeselectTool();
    onClearCanvas();
  }

  const frameClass = layoutPanelFrameClass(layoutMode, imageCount);
  const label = image.label ?? `Referência ${index + 1}`;
  const cursorClass = panEnabled
    ? "cursor-grab"
    : isActive && tool != null
      ? tool === "eraser"
        ? "cursor-cell"
        : "cursor-crosshair"
      : "cursor-default";

  return (
    <div
      ref={setPanelRef}
      data-image-id={image.id}
      className={`group relative mx-auto flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-[var(--photo-mat)] transition-all duration-200 ${
        layoutMode === "single" ? "w-full max-w-5xl" : "w-full"
      } ${
        isActive
          ? "border-[#ffb7d5]/50 shadow-[0_0_0_1px_rgba(255,183,213,0.25),0_12px_40px_rgba(0,0,0,0.35)]"
          : "border-foreground/8 opacity-90 hover:border-foreground/15 hover:opacity-100"
      }`}
      onMouseEnter={() => onHover(image.id)}
      onMouseLeave={() => onHover(null)}
      onPointerDown={() => onFocus()}
    >
      <div className={`relative mx-auto w-full shrink-0 overflow-hidden bg-[var(--photo-mat)] ${frameClass}`}>
        <div
          ref={viewportRef}
          className={`absolute inset-0 overflow-hidden touch-none ${cursorClass}`}
          onPointerDownCapture={(event) => {
            if (spaceHeldRef.current || spaceHeld) return;
            if (consumeToolClearPending()) {
              event.preventDefault();
              event.stopPropagation();
              canvasRef.current?.cancelInteraction();
            }
          }}
          onPointerDown={(event) => {
            if (spaceHeldRef.current || spaceHeld) {
              onFocus();
              handlePointerDown(event);
              return;
            }
            if (editingPinId) {
              onClosePin();
            }
          }}
          onPointerMove={panEnabled ? handlePointerMove : undefined}
          onPointerUp={panEnabled ? handlePointerEnd : undefined}
          onPointerCancel={panEnabled ? handlePointerEnd : undefined}
          onLostPointerCapture={panEnabled ? handleLostPointerCapture : undefined}
        >
          <div
            className={`absolute inset-0 overflow-hidden ${panEnabled ? "pointer-events-none" : ""}`}
            style={viewportTransformStyle(viewport)}
          >
            <ImageAnnotationCanvas
              ref={registerCanvasRef}
              embedded
              hideToolbar
              hidePinStrokes
              interactive={drawingActive}
              imageUrl={image.url}
              annotations={drawingStrokes}
              showAnnotations
              imageFitMode={viewport.fitMode}
              tool={tool ?? "freehand"}
              color={tool === "pin" ? pinColor : color}
              lineWidth={lineWidth}
              getNextPinNumber={getNextPinNumber}
              onPinClick={onOpenPin}
              onPinCreate={handlePinCreate}
              onChange={updateImageAnnotations}
              onSurfaceSizeChange={handleSurfaceSizeChange}
            />

            <VisualStudyPinLayer
              pins={pinStrokes}
              surface={surfaceSize}
              surfaceElementRef={surfaceElementRef}
              interactive={pinInteractive}
              highlightedPinId={highlightedPinId}
              editingPinId={editingPinId}
              movePinId={movePinId}
              onMovePinIdChange={setMovePinId}
              onOpenPin={onOpenPin}
              onMovePin={onMovePin}
              onMovePinStart={onMovePinStart}
              onMovePinComplete={onMovePinComplete}
            />

            {editingPin ? (
              <VisualStudyPinEditorPopover
                pin={editingPin}
                anchorX={editingPin.points[0] ?? 0}
                anchorY={editingPin.points[1] ?? 0}
                surface={surfaceSize}
                surfaceElementRef={surfaceElementRef}
                moveMode={movePinId === editingPin.id}
                onClose={onClosePin}
                onUpdatePin={onUpdatePin}
                onDeletePin={onDeletePin}
                onStartMove={() => setMovePinId(editingPin.id)}
              />
            ) : null}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-[16] flex items-start justify-between gap-2 bg-gradient-to-b from-black/55 to-transparent px-2.5 py-2">
          <span className="truncate text-[11px] font-medium text-foreground/80">{label}</span>
          {spaceHeld && isActive ? (
            <span className="shrink-0 rounded bg-foreground/10 px-1.5 py-0.5 text-[9px] text-foreground/60">Mover</span>
          ) : null}
        </div>

        {isActive ? (
          <VisualStudyFloatingToolbar
            tool={tool}
            onToolChange={onToolChange}
            color={color}
            onColorChange={onColorChange}
            lineWidth={lineWidth}
            onLineWidthChange={onLineWidthChange}
            overlaysVisible={overlaysVisible}
            onToggleOverlays={handleToggleOverlays}
            onClearCanvas={handleClearCanvas}
            onResetView={handleResetView}
            onEyedropper={handleEyedropper}
            onDeselectTool={onDeselectTool}
          />
        ) : null}
      </div>
    </div>
  );
}
