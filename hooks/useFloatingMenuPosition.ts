"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type FloatingMenuPosition = {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
};

function positionsEqual(a: FloatingMenuPosition | null, b: FloatingMenuPosition | null) {
  if (!a || !b) {
    return a === b;
  }

  return a.left === b.left && a.width === b.width && a.top === b.top && a.bottom === b.bottom;
}

export function useFloatingMenuPosition(
  inputRef: RefObject<HTMLInputElement | null>,
  active: boolean,
  options?: { suggestUpward?: boolean }
) {
  const [menuPosition, setMenuPosition] = useState<FloatingMenuPosition | null>(null);
  const frameRef = useRef(0);
  const lastPositionRef = useRef<FloatingMenuPosition | null>(null);

  useEffect(() => {
    if (!active) {
      lastPositionRef.current = null;
      setMenuPosition(null);
      return;
    }

    function measure() {
      const input = inputRef.current;

      if (!input) {
        return;
      }

      const rect = input.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = options?.suggestUpward || spaceBelow < 200;
      const next: FloatingMenuPosition = {
        left: rect.left,
        width: rect.width,
        ...(openUpward ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 })
      };

      if (positionsEqual(lastPositionRef.current, next)) {
        return;
      }

      lastPositionRef.current = next;
      setMenuPosition(next);
    }

    function scheduleMeasure() {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(measure);
    }

    measure();
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.visualViewport?.addEventListener("resize", scheduleMeasure);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", scheduleMeasure);
      window.visualViewport?.removeEventListener("resize", scheduleMeasure);
    };
  }, [active, inputRef, options?.suggestUpward]);

  return menuPosition;
}
