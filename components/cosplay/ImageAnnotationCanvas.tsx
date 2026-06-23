"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import type { CosplayAnnotationStroke } from "@/lib/cosplay/types";
import { clientToImageSurface, type ImageSurfaceSize } from "@/lib/cosplay/imageSurfaceCoords";
import { imageFitClass } from "@/lib/cosplay/imageViewport";
import { formatPinNumber } from "@/lib/cosplay/visualStudy";
import { cosplayButtonClass, cosplayInputClass } from "./cosplayUi";
import { CosplayMediaPreview, isLikelyVideoUrl } from "./CosplayImageUpload";

export type AnnotationTool = CosplayAnnotationStroke["tool"] | "eraser";

/** Visual study pointer mode — no drawing tool selected. */
export type VisualStudyTool = AnnotationTool | null;

export const ANNOTATION_TOOLS: { id: AnnotationTool; label: string }[] = [
  { id: "freehand", label: "Pincel" },
  { id: "eraser", label: "Borracha" },
  { id: "arrow", label: "Seta" },
  { id: "circle", label: "Círculo" },
  { id: "rect", label: "Retângulo" },
  { id: "text", label: "Texto" },
  { id: "pin", label: "Pin" }
];

const TOOL_LABELS: Record<CosplayAnnotationStroke["tool"], string> = {
  freehand: "Desenho",
  arrow: "Seta",
  circle: "Círculo",
  rect: "Retângulo",
  text: "Texto",
  pin: "Pin"
};

export type ImageAnnotationCanvasHandle = {
  cancelInteraction: () => void;
  getSurfaceSize: () => ImageSurfaceSize;
  getSurfaceElement: () => HTMLDivElement | null;
};

type ImageAnnotationCanvasProps = {
  imageUrl: string | null;
  annotations: CosplayAnnotationStroke[];
  onChange: (annotations: CosplayAnnotationStroke[]) => void;
  onSave?: () => void;
  saving?: boolean;
  size?: "default" | "large" | "embedded";
  embedded?: boolean;
  interactive?: boolean;
  hideToolbar?: boolean;
  tool?: AnnotationTool;
  onToolChange?: (tool: AnnotationTool) => void;
  color?: string;
  onColorChange?: (color: string) => void;
  lineWidth?: number;
  onStrokeAdded?: (stroke: CosplayAnnotationStroke) => void;
  showAnnotations?: boolean;
  getNextPinNumber?: () => number;
  onPinClick?: (stroke: CosplayAnnotationStroke) => void;
  onPinCreate?: (stroke: CosplayAnnotationStroke) => void;
  imageFitMode?: "fit" | "fill" | "original" | "free";
  /** When true, pins are rendered externally (e.g. interactive HTML overlay). */
  hidePinStrokes?: boolean;
  onSurfaceSizeChange?: (size: ImageSurfaceSize) => void;
};

function distanceToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function strokeHitTest(stroke: CosplayAnnotationStroke, x: number, y: number, radius: number) {
  const points = normalizeStrokePoints(stroke.points);
  if (points.length < 2 && stroke.tool !== "pin" && stroke.tool !== "text") return false;

  const [x1, y1, x2, y2] = points;
  const threshold = radius + (stroke.lineWidth ?? 2);

  switch (stroke.tool) {
    case "freehand": {
      for (let i = 0; i < points.length - 2; i += 2) {
        const dist = distanceToSegment(
          x,
          y,
          points[i],
          points[i + 1],
          points[i + 2],
          points[i + 3]
        );
        if (dist <= threshold) return true;
      }
      return false;
    }
    case "arrow":
      return distanceToSegment(x, y, x1, y1, x2, y2) <= threshold;
    case "circle": {
      const r = Math.hypot(x2 - x1, y2 - y1);
      return Math.abs(Math.hypot(x - x1, y - y1) - r) <= threshold;
    }
    case "rect": {
      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      const top = Math.min(y1, y2);
      const bottom = Math.max(y1, y2);
      const inside = x >= left - threshold && x <= right + threshold && y >= top - threshold && y <= bottom + threshold;
      const onEdge =
        (Math.abs(x - left) <= threshold || Math.abs(x - right) <= threshold) &&
        y >= top - threshold &&
        y <= bottom + threshold;
      const onVertical =
        (Math.abs(y - top) <= threshold || Math.abs(y - bottom) <= threshold) &&
        x >= left - threshold &&
        x <= right + threshold;
      return inside && (onEdge || onVertical || (x > left && x < right && y > top && y < bottom));
    }
    case "text":
      return Math.hypot(x - x1, y - y1) <= threshold + 16;
    case "pin":
      return Math.hypot(x - x1, y - y1) <= threshold + 10;
    default:
      return false;
  }
}

function normalizeStrokePoints(points: number[] | undefined) {
  if (!Array.isArray(points)) return [];
  return points.map((value) => Number(value)).filter((value) => Number.isFinite(value));
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: CosplayAnnotationStroke, opacity = 1) {
  const points = normalizeStrokePoints(stroke.points);
  if (points.length < 2 && stroke.tool !== "pin" && stroke.tool !== "text") return;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = stroke.color || "#ff4d8d";
  ctx.fillStyle = stroke.color || "#ff4d8d";
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  ctx.lineWidth = (stroke.lineWidth ?? 2) * dpr;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const [x1, y1, x2, y2] = points;

  switch (stroke.tool) {
    case "freehand": {
      if (points.length >= 4) {
        ctx.beginPath();
        for (let i = 0; i < points.length; i += 2) {
          const x = points[i];
          const y = points[i + 1];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (points.length >= 2) {
        ctx.beginPath();
        ctx.arc(points[0], points[1], Math.max(2, ctx.lineWidth / 2), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "arrow": {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 12;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - 0.4), y2 - head * Math.sin(angle - 0.4));
      ctx.lineTo(x2 - head * Math.cos(angle + 0.4), y2 - head * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "circle": {
      const radius = Math.hypot(x2 - x1, y2 - y1);
      ctx.beginPath();
      ctx.arc(x1, y1, radius, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "rect": {
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      break;
    }
    case "text": {
      ctx.font = `${14 * dpr}px Inter, sans-serif`;
      ctx.fillText(stroke.text ?? stroke.note ?? "Anotação", x1, y1);
      break;
    }
    case "pin": {
      const px = points[0] ?? 0;
      const py = points[1] ?? 0;
      ctx.beginPath();
      ctx.arc(px, py, 11 * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5 * dpr;
      ctx.stroke();
      const label = formatPinNumber(stroke.pinNumber ?? 1);
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${11 * dpr}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, px, py);
      break;
    }
  }

  ctx.restore();
}

function renderAnnotationStrokeSvg(stroke: CosplayAnnotationStroke) {
  const points = normalizeStrokePoints(stroke.points);
  if (points.length < 2 && stroke.tool !== "pin" && stroke.tool !== "text") return null;

  const color = stroke.color || "#ff4d8d";
  const lw = stroke.lineWidth ?? 2;
  const [x1, y1, x2, y2] = points;

  switch (stroke.tool) {
    case "freehand": {
      if (points.length >= 4) {
        let d = "";
        for (let i = 0; i < points.length; i += 2) {
          d += `${i === 0 ? "M" : "L"}${points[i]},${points[i + 1]}`;
        }
        return (
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={lw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      }
      if (points.length >= 2) {
        return <circle cx={points[0]} cy={points[1]} r={Math.max(2, lw / 2)} fill={color} />;
      }
      return null;
    }
    case "arrow": {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 12;
      const headPoints = [
        `${x2},${y2}`,
        `${x2 - head * Math.cos(angle - 0.4)},${y2 - head * Math.sin(angle - 0.4)}`,
        `${x2 - head * Math.cos(angle + 0.4)},${y2 - head * Math.sin(angle + 0.4)}`
      ].join(" ");
      return (
        <g>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={lw} strokeLinecap="round" />
          <polygon points={headPoints} fill={color} />
        </g>
      );
    }
    case "circle": {
      const radius = Math.hypot(x2 - x1, y2 - y1);
      return <circle cx={x1} cy={y1} r={radius} fill="none" stroke={color} strokeWidth={lw} />;
    }
    case "rect": {
      return (
        <rect
          x={Math.min(x1, x2)}
          y={Math.min(y1, y2)}
          width={Math.abs(x2 - x1)}
          height={Math.abs(y2 - y1)}
          fill="none"
          stroke={color}
          strokeWidth={lw}
        />
      );
    }
    case "text": {
      return (
        <text x={x1} y={y1} fill={color} fontSize={14} fontFamily="Inter, sans-serif">
          {stroke.text ?? stroke.note ?? "Anotação"}
        </text>
      );
    }
    case "pin": {
      return (
        <g>
          <circle cx={x1} cy={y1} r={11} fill={color} stroke="#ffffff" strokeWidth={1.5} />
          <text
            x={x1}
            y={y1}
            fill="#ffffff"
            fontSize={11}
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Inter, sans-serif"
          >
            {formatPinNumber(stroke.pinNumber ?? 1)}
          </text>
        </g>
      );
    }
    default:
      return null;
  }
}

function paintPlaceholder(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, message?: string) {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.font = "12px Inter, sans-serif";
  ctx.textAlign = "center";

  if (message) {
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
    return;
  }

  ctx.fillText("Envie uma imagem acima", canvas.width / 2, canvas.height / 2 - 8);
  ctx.fillText("para começar", canvas.width / 2, canvas.height / 2 + 10);
}

type AnnotationToolbarProps = {
  tool: AnnotationTool;
  onToolChange: (tool: AnnotationTool) => void;
  color: string;
  onColorChange: (color: string) => void;
  onClearDrawings?: () => void;
  clearDrawingsLabel?: string;
  onClearAll?: () => void;
  onSave?: () => void;
  saving?: boolean;
  navigationMode?: boolean;
  onNavigationModeChange?: (enabled: boolean) => void;
};

export function AnnotationToolbar({
  tool,
  onToolChange,
  color,
  onColorChange,
  onClearDrawings,
  clearDrawingsLabel = "Limpar desenhos",
  onClearAll,
  onSave,
  saving,
  navigationMode = false,
  onNavigationModeChange
}: AnnotationToolbarProps) {
  return (
    <div className="space-y-3">
      {onNavigationModeChange ? (
        <div className="flex gap-1 rounded-lg bg-foreground/[0.04] p-0.5">
          <button
            type="button"
            onClick={() => onNavigationModeChange(false)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[10px] font-medium transition ${
              !navigationMode
                ? "bg-[#ffb7d5]/25 text-[#ffd6e7] shadow-[0_0_12px_rgba(255,183,213,0.25)] ring-1 ring-[#ffb7d5]/40"
                : "text-foreground/45 hover:text-foreground/70"
            }`}
          >
            Desenho
          </button>
          <button
            type="button"
            onClick={() => onNavigationModeChange(true)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[10px] font-medium transition ${
              navigationMode
                ? "bg-[#ffb7d5]/25 text-[#ffd6e7] shadow-[0_0_12px_rgba(255,183,213,0.25)] ring-1 ring-[#ffb7d5]/40"
                : "text-foreground/45 hover:text-foreground/70"
            }`}
          >
            Navegação
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        {ANNOTATION_TOOLS.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={navigationMode}
            onClick={() => onToolChange(item.id)}
            className={`rounded-lg px-2 py-1 text-[11px] transition disabled:cursor-not-allowed disabled:opacity-35 ${
              tool === item.id && !navigationMode
                ? "bg-[#ffb7d5]/25 text-[#ffb7d5] shadow-[0_0_14px_rgba(255,183,213,0.3)] ring-1 ring-[#ffb7d5]/50"
                : "bg-foreground/5 text-foreground/55 hover:bg-foreground/8 hover:text-foreground/75"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label
        className={`inline-flex w-full items-center gap-2 rounded-lg border border-foreground/10 bg-foreground/5 px-2 py-1 text-xs text-foreground/70 ${
          navigationMode ? "opacity-40" : ""
        }`}
      >
        <span>Cor</span>
        <input
          type="color"
          value={color}
          disabled={navigationMode}
          onChange={(event) => onColorChange(event.target.value)}
          className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0 disabled:cursor-not-allowed"
          aria-label="Escolher cor RGB"
        />
        <span className="font-mono text-[10px] uppercase text-foreground/45">{color}</span>
      </label>

      <div className="flex flex-col gap-1.5">
        {onClearDrawings ? (
          <button type="button" className={`${cosplayButtonClass} w-full text-xs`} onClick={onClearDrawings}>
            {clearDrawingsLabel}
          </button>
        ) : null}
        {onClearAll ? (
          <button
            type="button"
            className={`${cosplayButtonClass} w-full text-xs text-error/80 hover:border-error/40 hover:text-error`}
            onClick={onClearAll}
          >
            Limpar anotações
          </button>
        ) : null}
        {onSave ? (
          <button type="button" className={`${cosplayButtonClass} w-full text-xs`} onClick={onSave} disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export const ImageAnnotationCanvas = forwardRef<ImageAnnotationCanvasHandle, ImageAnnotationCanvasProps>(
  function ImageAnnotationCanvas(
    {
      imageUrl,
      annotations,
      onChange,
      onSave,
      saving,
      size = "default",
      embedded = false,
      interactive = true,
      hideToolbar = false,
      tool: controlledTool,
      onToolChange,
      color: controlledColor,
      onColorChange,
      lineWidth: controlledLineWidth = 2,
      onStrokeAdded,
      showAnnotations = true,
      getNextPinNumber,
      onPinClick,
      onPinCreate,
      imageFitMode = "fit",
      hidePinStrokes = false,
      onSurfaceSizeChange
    },
    ref
  ) {
    const bgCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const annotationsRef = useRef(annotations);
    const showAnnotationsRef = useRef(showAnnotations);
    const onChangeRef = useRef(onChange);
    const onStrokeAddedRef = useRef(onStrokeAdded);
    const onSurfaceSizeChangeRef = useRef(onSurfaceSizeChange);
    const interactiveRef = useRef(interactive);
    const toolRef = useRef<AnnotationTool>(controlledTool ?? "freehand");
    const colorRef = useRef(controlledColor ?? "#ff4d8d");
    const lineWidthRef = useRef(controlledLineWidth);
    const activePointerRef = useRef<number | null>(null);
    const [internalTool, setInternalTool] = useState<AnnotationTool>("freehand");
    const [internalColor, setInternalColor] = useState("#ff4d8d");
    const [textPrompt, setTextPrompt] = useState("");
    const [pendingTextPoint, setPendingTextPoint] = useState<[number, number] | null>(null);
    const drawingRef = useRef<{ stroke: CosplayAnnotationStroke | null; isDrawing: boolean }>({
      stroke: null,
      isDrawing: false
    });
    const eraserDraftRef = useRef<CosplayAnnotationStroke[] | null>(null);
    const rafRef = useRef<number | null>(null);
    const viewSizeRef = useRef({ width: 1, height: 1 });
    const [viewSize, setViewSize] = useState({ width: 1, height: 1 });
    const [paintGeneration, setPaintGeneration] = useState(0);

    const tool = controlledTool ?? internalTool;
    const color = controlledColor ?? internalColor;
    const mediaClassName = `pointer-events-none absolute inset-0 z-0 bg-[var(--photo-mat)] ${imageFitClass(imageFitMode)}`;

    annotationsRef.current = annotations;
    showAnnotationsRef.current = showAnnotations;
    onChangeRef.current = onChange;
    onStrokeAddedRef.current = onStrokeAdded;
    onSurfaceSizeChangeRef.current = onSurfaceSizeChange;
    interactiveRef.current = interactive;
    toolRef.current = tool;
    colorRef.current = color;
    lineWidthRef.current = controlledLineWidth;

    function setTool(next: AnnotationTool) {
      if (onToolChange) onToolChange(next);
      else setInternalTool(next);
    }

    function setColor(next: string) {
      if (onColorChange) onColorChange(next);
      else setInternalColor(next);
    }

    const redrawScene = useCallback(() => {
      const canvas = bgCanvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!imageUrl && !embedded) {
        paintPlaceholder(ctx, canvas);
      }

      const drawingStroke = drawingRef.current.stroke;

      if (showAnnotationsRef.current) {
        const source = eraserDraftRef.current ?? annotationsRef.current;
        for (const stroke of source) {
          drawStroke(ctx, stroke, 1);
        }
      }

      if (drawingStroke) {
        drawStroke(ctx, drawingStroke, 1);
      }
    }, [embedded, imageUrl]);

    const scheduleRedraw = useCallback(() => {
      if (embedded) {
        setPaintGeneration((value) => value + 1);
        return;
      }

      if (rafRef.current != null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        redrawScene();
      });
    }, [embedded, redrawScene]);

    const syncSurfaceDimensions = useCallback(() => {
      const container = containerRef.current;
      if (!container) return false;

      const rect = container.getBoundingClientRect();
      let cssWidth = Math.round(rect.width) || container.clientWidth;
      let cssHeight = Math.round(rect.height) || container.clientHeight;

      if (cssHeight <= 0 && cssWidth > 0) {
        cssHeight = Math.round((cssWidth * 4) / 3);
      }

      cssWidth = Math.max(1, cssWidth);
      cssHeight = Math.max(1, cssHeight);

      if (embedded) {
        if (viewSizeRef.current.width === cssWidth && viewSizeRef.current.height === cssHeight) {
          return false;
        }
        viewSizeRef.current = { width: cssWidth, height: cssHeight };
        setViewSize({ width: cssWidth, height: cssHeight });
        onSurfaceSizeChangeRef.current?.(viewSizeRef.current);
        return true;
      }

      const canvas = bgCanvasRef.current;
      if (!canvas) return false;

      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const width = Math.max(1, Math.round(cssWidth * dpr));
      const height = Math.max(1, Math.round(cssHeight * dpr));

      if (canvas.width === width && canvas.height === height) return false;

      canvas.width = width;
      canvas.height = height;

      return true;
    }, [embedded]);

    const handleMediaReady = useCallback(() => {
      syncSurfaceDimensions();
      scheduleRedraw();
    }, [scheduleRedraw, syncSurfaceDimensions]);

    const cancelInteraction = useCallback(() => {
      const captureTarget = containerRef.current;
      if (captureTarget && activePointerRef.current != null && captureTarget.hasPointerCapture(activePointerRef.current)) {
        try {
          captureTarget.releasePointerCapture(activePointerRef.current);
        } catch {
          // ignore
        }
      }
      activePointerRef.current = null;
      drawingRef.current = { stroke: null, isDrawing: false };
      eraserDraftRef.current = null;
      setPendingTextPoint(null);
      setTextPrompt("");
      scheduleRedraw();
    }, [scheduleRedraw]);

    useImperativeHandle(
      ref,
      () => ({
        cancelInteraction,
        getSurfaceSize: () => viewSizeRef.current,
        getSurfaceElement: () => containerRef.current
      }),
      [cancelInteraction]
    );

    useEffect(() => {
      if (!interactive) cancelInteraction();
    }, [interactive, cancelInteraction]);

    useEffect(() => {
      setPendingTextPoint(null);
      setTextPrompt("");
    }, [tool]);

    useEffect(() => {
      eraserDraftRef.current = null;
      scheduleRedraw();
    }, [annotations, showAnnotations, scheduleRedraw]);

    useEffect(() => {
      scheduleRedraw();
    }, [imageUrl, scheduleRedraw]);

    useEffect(() => {
      scheduleRedraw();
    }, [scheduleRedraw]);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const handleResize = () => {
        syncSurfaceDimensions();
        scheduleRedraw();
      };

      handleResize();
      const retryId1 = window.requestAnimationFrame(handleResize);
      const retryId2 = window.setTimeout(handleResize, 120);
      const retryId3 = window.setTimeout(handleResize, 400);
      window.addEventListener("resize", handleResize);
      const observer = new ResizeObserver(handleResize);
      observer.observe(container);
      if (embedded) {
        let ancestor: HTMLElement | null = container.parentElement;
        for (let depth = 0; ancestor && depth < 5; depth += 1) {
          observer.observe(ancestor);
          ancestor = ancestor.parentElement;
        }
      }

      return () => {
        window.cancelAnimationFrame(retryId1);
        window.clearTimeout(retryId2);
        window.clearTimeout(retryId3);
        window.removeEventListener("resize", handleResize);
        observer.disconnect();
        if (rafRef.current != null) {
          window.cancelAnimationFrame(rafRef.current);
        }
      };
    }, [embedded, syncSurfaceDimensions, scheduleRedraw]);

    useEffect(() => {
      return () => {
        cancelInteraction();
      };
    }, [cancelInteraction]);

    function getPoint(clientX: number, clientY: number) {
      const container = containerRef.current;
      if (!container) return { x: 0, y: 0 };

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };

      if (embedded) {
        return clientToImageSurface(clientX, clientY, rect, viewSizeRef.current);
      }

      const canvas = bgCanvasRef.current;
      if (!canvas || canvas.width <= 0 || canvas.height <= 0) {
        return { x: 0, y: 0 };
      }

      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    }

    function eraseAt(source: CosplayAnnotationStroke[], x: number, y: number) {
      const radius = Math.max(8, lineWidthRef.current * 4);
      return source.filter((stroke) => !strokeHitTest(stroke, x, y, radius));
    }

    function finishPointerSession() {
      const captureTarget = containerRef.current;
      if (captureTarget && activePointerRef.current != null && captureTarget.hasPointerCapture(activePointerRef.current)) {
        try {
          captureTarget.releasePointerCapture(activePointerRef.current);
        } catch {
          // ignore
        }
      }
      activePointerRef.current = null;
    }

    function commitStroke() {
      const currentTool = toolRef.current;

      if (currentTool === "eraser" && eraserDraftRef.current) {
        const next = eraserDraftRef.current;
        annotationsRef.current = next;
        onChangeRef.current(next);
        eraserDraftRef.current = null;
        drawingRef.current = { stroke: null, isDrawing: false };
        scheduleRedraw();
        return;
      }

      if (!drawingRef.current.stroke) {
        drawingRef.current = { stroke: null, isDrawing: false };
        return;
      }

      const stroke = drawingRef.current.stroke;
      const next = [...annotationsRef.current, stroke];
      annotationsRef.current = next;
      onChangeRef.current(next);
      onStrokeAddedRef.current?.(stroke);
      drawingRef.current = { stroke: null, isDrawing: false };
      scheduleRedraw();
    }

    function handlePointerMoveEvent(clientX: number, clientY: number) {
      if (!interactiveRef.current || !drawingRef.current.isDrawing) return;

      const { x, y } = getPoint(clientX, clientY);
      const currentTool = toolRef.current;

      if (currentTool === "eraser") {
        eraserDraftRef.current = eraseAt(eraserDraftRef.current ?? annotationsRef.current, x, y);
        scheduleRedraw();
        return;
      }

      if (!drawingRef.current.stroke) return;
      const stroke = drawingRef.current.stroke;

      if (stroke.tool === "freehand") {
        stroke.points.push(x, y);
      } else {
        stroke.points[2] = x;
        stroke.points[3] = y;
      }

      scheduleRedraw();
    }

    function handlePointerUpEvent() {
      if (!drawingRef.current.isDrawing) return;
      finishPointerSession();
      commitStroke();
    }

    function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
      if (!interactiveRef.current) return;
      if (event.button !== 0) return;

      event.preventDefault();
      event.stopPropagation();
      syncSurfaceDimensions();

      activePointerRef.current = event.pointerId;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // pointer capture optional
      }

      const { x, y } = getPoint(event.clientX, event.clientY);
      const currentTool = toolRef.current;
      const strokeColor = colorRef.current;
      const strokeWidth = lineWidthRef.current;

      if (currentTool === "eraser") {
        eraserDraftRef.current = eraseAt(annotationsRef.current, x, y);
        drawingRef.current = { stroke: null, isDrawing: true };
        scheduleRedraw();
        return;
      }

      if (currentTool === "text") {
        finishPointerSession();
        setPendingTextPoint([x, y]);
        return;
      }

      if (currentTool !== "pin" && onPinClick) {
        const radius = Math.max(8, strokeWidth * 4);
        const hit = [...annotationsRef.current].reverse().find(
          (stroke) => stroke.tool === "pin" && strokeHitTest(stroke, x, y, radius)
        );
        if (hit) {
          finishPointerSession();
          onPinClick(hit);
          return;
        }
      }

      if (currentTool === "pin") {
        const stroke: CosplayAnnotationStroke = {
          id: crypto.randomUUID(),
          tool: "pin",
          color: strokeColor,
          points: [x, y],
          lineWidth: strokeWidth,
          pinNumber: getNextPinNumber?.()
        };
        if (hidePinStrokes) {
          onPinCreate?.(stroke);
        } else {
          const next = [...annotationsRef.current, stroke];
          annotationsRef.current = next;
          onChangeRef.current(next);
          onStrokeAddedRef.current?.(stroke);
          onPinCreate?.(stroke);
        }
        finishPointerSession();
        scheduleRedraw();
        return;
      }

      const stroke: CosplayAnnotationStroke = {
        id: crypto.randomUUID(),
        tool: currentTool,
        color: strokeColor,
        points: currentTool === "freehand" ? [x, y] : [x, y, x, y],
        lineWidth: strokeWidth
      };

      drawingRef.current = { stroke, isDrawing: true };
      scheduleRedraw();
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
      if (activePointerRef.current != null && event.pointerId !== activePointerRef.current) return;
      handlePointerMoveEvent(event.clientX, event.clientY);
    }

    function stopDrawing(event: React.PointerEvent<HTMLDivElement>) {
      if (activePointerRef.current != null && event.pointerId !== activePointerRef.current) return;
      handlePointerUpEvent();
    }

    useEffect(() => {
      function onWindowPointerMove(event: PointerEvent) {
        if (!interactiveRef.current || !drawingRef.current.isDrawing) return;
        if (activePointerRef.current != null && event.pointerId !== activePointerRef.current) return;
        handlePointerMoveEvent(event.clientX, event.clientY);
      }

      function onWindowPointerUp(event: PointerEvent) {
        if (!drawingRef.current.isDrawing) return;
        if (activePointerRef.current != null && event.pointerId !== activePointerRef.current) return;
        handlePointerUpEvent();
      }

      window.addEventListener("pointermove", onWindowPointerMove);
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerUp);

      return () => {
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerUp);
        window.removeEventListener("pointercancel", onWindowPointerUp);
      };
    });

    function addTextAnnotation() {
      if (!pendingTextPoint || !textPrompt.trim()) return;

      const stroke: CosplayAnnotationStroke = {
        id: crypto.randomUUID(),
        tool: "text",
        color,
        points: pendingTextPoint,
        text: textPrompt.trim(),
        note: textPrompt.trim()
      };

      onChangeRef.current([...annotationsRef.current, stroke]);
      onStrokeAddedRef.current?.(stroke);
      annotationsRef.current = [...annotationsRef.current, stroke];
      setTextPrompt("");
      setPendingTextPoint(null);
      scheduleRedraw();
    }

    const shellClass = embedded
      ? "absolute inset-0 touch-none"
      : "relative min-h-[200px] w-full touch-none overflow-hidden rounded-xl border border-foreground/10 bg-black/30";

    const interactionClass = interactive
      ? tool === "eraser"
        ? "cursor-cell"
        : "cursor-crosshair"
      : "cursor-default";

    const visibleStrokes = showAnnotations
      ? (eraserDraftRef.current ?? annotations).filter((stroke) => !hidePinStrokes || stroke.tool !== "pin")
      : [];
    const draftStroke = drawingRef.current.stroke;
    void paintGeneration;

    return (
      <div className={embedded ? "absolute inset-0" : "min-w-0 space-y-3"}>
        {!hideToolbar && !embedded ? (
          <AnnotationToolbar
            tool={tool}
            onToolChange={setTool}
            color={color}
            onColorChange={setColor}
            onClearAll={() => onChangeRef.current([])}
            onSave={onSave}
            saving={saving}
          />
        ) : null}

        {pendingTextPoint && interactive ? (
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col gap-2 rounded-lg border border-foreground/10 bg-black/85 p-2 sm:flex-row">
            <input
              className={cosplayInputClass}
              placeholder='Ex.: "Manga 3cm mais curta"'
              value={textPrompt}
              onChange={(event) => setTextPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") addTextAnnotation();
              }}
            />
            <button type="button" className={`${cosplayButtonClass} w-full sm:w-auto`} onClick={addTextAnnotation}>
              Adicionar anotação
            </button>
          </div>
        ) : null}

        <div
          ref={containerRef}
          className={`${shellClass} ${interactionClass}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
        >
          {imageUrl ? (
            isLikelyVideoUrl(imageUrl) ? (
              <CosplayMediaPreview
                src={imageUrl}
                alt=""
                className={mediaClassName}
              />
            ) : (
              <img
                src={imageUrl}
                alt=""
                loading="eager"
                decoding="async"
                onLoad={handleMediaReady}
                className={mediaClassName}
              />
            )
          ) : embedded ? (
            <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center bg-surface px-4 text-center text-xs text-foreground/35">
              Envie uma imagem para começar
            </div>
          ) : null}
          {embedded ? (
            <svg
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              viewBox={`0 0 ${viewSize.width} ${viewSize.height}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              {visibleStrokes.map((stroke) => (
                <g key={stroke.id}>{renderAnnotationStrokeSvg(stroke)}</g>
              ))}
              {draftStroke ? <g key="__draft__">{renderAnnotationStrokeSvg(draftStroke)}</g> : null}
            </svg>
          ) : (
            <canvas
              ref={bgCanvasRef}
              className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
              aria-hidden
            />
          )}
        </div>
      </div>
    );
  }
);

export function getAnnotationStrokeLabel(stroke: CosplayAnnotationStroke) {
  return TOOL_LABELS[stroke.tool];
}
