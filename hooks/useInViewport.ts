"use client";

import { useEffect, useState, type RefObject } from "react";

type UseInViewportOptions = {
  rootMargin?: string;
  threshold?: number;
  disabled?: boolean;
};

function isEntryActive(entry: IntersectionObserverEntry) {
  return entry.isIntersecting && document.visibilityState !== "hidden";
}

export function useInViewport<T extends Element>(
  ref: RefObject<T | null>,
  { rootMargin = "0px", threshold = 0.05, disabled = false }: UseInViewportOptions = {}
) {
  const [isInViewport, setIsInViewport] = useState(true);

  useEffect(() => {
    if (disabled) {
      setIsInViewport(true);
      return;
    }

    const node = ref.current;

    if (!node) {
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsInViewport(isEntryActive(entry));
        }
      },
      { rootMargin, threshold }
    );

    const syncFromObserver = () => {
      const entries = observer.takeRecords();
      const entry = entries.at(-1);

      if (entry) {
        setIsInViewport(isEntryActive(entry));
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setIsInViewport(false);
        return;
      }

      syncFromObserver();
    };

    observer.observe(node);
    rafId = window.requestAnimationFrame(syncFromObserver);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, [disabled, rootMargin, threshold]);

  return isInViewport;
}
