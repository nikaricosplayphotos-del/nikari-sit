"use client";

import { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useAnimatedNumber(value: number, durationMs = 600) {
  const [display, setDisplay] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    const from = previousRef.current;
    const to = value;
    previousRef.current = to;

    if (from === to) return;

    if (prefersReducedMotion()) {
      setDisplay(to);
      return;
    }

    const start = performance.now();

    function frame(now: number) {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }, [durationMs, value]);

  return display;
}

export function useProgressPulse(value: number) {
  const [pulsing, setPulsing] = useState(false);
  const previousRef = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion()) {
      previousRef.current = value;
      return;
    }

    if (value > previousRef.current) {
      setPulsing(true);
      const timer = window.setTimeout(() => setPulsing(false), 900);
      previousRef.current = value;
      return () => window.clearTimeout(timer);
    }
    previousRef.current = value;
  }, [value]);

  return pulsing;
}
