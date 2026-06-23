"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import type { CosplayImageViewportState } from "@/lib/cosplay/types";

type DragSession = {
  pointerId: number;
  startX: number;
  startY: number;
  startPanX: number;
  startPanY: number;
};

type UseVisualStudyViewportOptions = {
  panEnabled: boolean;
  spaceHeldRef?: RefObject<boolean>;
  wheelEnabled: boolean;
  viewport: CosplayImageViewportState;
  onViewportChange: (viewport: CosplayImageViewportState) => void;
};

export function useVisualStudyViewport({
  panEnabled,
  spaceHeldRef,
  wheelEnabled,
  viewport,
  onViewportChange
}: UseVisualStudyViewportOptions) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportStateRef = useRef(viewport);
  const onViewportChangeRef = useRef(onViewportChange);
  const panEnabledRef = useRef(panEnabled);
  const wheelEnabledRef = useRef(wheelEnabled);
  const dragSessionRef = useRef<DragSession | null>(null);
  const detachWindowListenersRef = useRef<(() => void) | null>(null);

  viewportStateRef.current = viewport;
  onViewportChangeRef.current = onViewportChange;
  panEnabledRef.current = panEnabled;
  wheelEnabledRef.current = wheelEnabled;

  const resetCursor = useCallback((element?: HTMLDivElement | null) => {
    const target = element ?? viewportRef.current;
    if (!target) return;
    target.style.cursor = panEnabledRef.current ? "grab" : "";
    document.body.style.cursor = "";
  }, []);

  const endDragSession = useCallback(
    (source?: HTMLDivElement | null) => {
      const session = dragSessionRef.current;
      const element = source ?? viewportRef.current;

      detachWindowListenersRef.current?.();
      detachWindowListenersRef.current = null;

      if (session && element?.hasPointerCapture(session.pointerId)) {
        try {
          element.releasePointerCapture(session.pointerId);
        } catch {
          // pointer may already be released
        }
      }

      dragSessionRef.current = null;
      resetCursor(element);
    },
    [resetCursor]
  );

  const attachWindowSafetyListeners = useCallback(() => {
    detachWindowListenersRef.current?.();

    const handleWindowPointerEnd = (event: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;
      endDragSession(viewportRef.current);
    };

    window.addEventListener("pointerup", handleWindowPointerEnd);
    window.addEventListener("pointercancel", handleWindowPointerEnd);

    detachWindowListenersRef.current = () => {
      window.removeEventListener("pointerup", handleWindowPointerEnd);
      window.removeEventListener("pointercancel", handleWindowPointerEnd);
      detachWindowListenersRef.current = null;
    };
  }, [endDragSession]);

  useEffect(() => {
    if (panEnabled) return;
    endDragSession(viewportRef.current);
  }, [panEnabled, endDragSession]);

  useEffect(() => {
    return () => {
      endDragSession(viewportRef.current);
    };
  }, [endDragSession]);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;

    const handleWheel = (event: WheelEvent) => {
      if (!wheelEnabledRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      const current = viewportStateRef.current;
      const delta = event.deltaY > 0 ? -0.08 : 0.08;
      onViewportChangeRef.current({
        ...current,
        fitMode: "free",
        zoom: Math.min(4, Math.max(0.5, current.zoom + delta))
      });
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [wheelEnabled]);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!panEnabledRef.current && !spaceHeldRef?.current) return;
      if (event.button !== 0) return;

      event.preventDefault();
      event.stopPropagation();

      const target = event.currentTarget;

      try {
        target.setPointerCapture(event.pointerId);
      } catch {
        return;
      }

      dragSessionRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startPanX: viewportStateRef.current.panX,
        startPanY: viewportStateRef.current.panY
      };

      target.style.cursor = "grabbing";
      attachWindowSafetyListeners();
    },
    [attachWindowSafetyListeners, spaceHeldRef]
  );

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || (!panEnabledRef.current && !spaceHeldRef?.current)) return;
    if (event.pointerId !== session.pointerId) return;

    event.preventDefault();

    onViewportChangeRef.current({
      ...viewportStateRef.current,
      fitMode: "free",
      panX: session.startPanX + (event.clientX - session.startX),
      panY: session.startPanY + (event.clientY - session.startY)
    });
  }, [spaceHeldRef]);

  const handlePointerEnd = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const session = dragSessionRef.current;
      if (!session || event.pointerId !== session.pointerId) return;
      endDragSession(event.currentTarget);
    },
    [endDragSession]
  );

  return {
    viewportRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
    handleLostPointerCapture: handlePointerEnd
  };
}
