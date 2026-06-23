"use client";

import { useEffect } from "react";

/** Closes floating menus on scroll instead of repositioning — avoids mobile flicker. */
export function useCloseOnAncestorScroll(active: boolean, onClose: () => void, ignoreSelector?: string) {
  useEffect(() => {
    if (!active) {
      return;
    }

    function handleScroll(event: Event) {
      const target = event.target;

      if (!(target instanceof Element)) {
        onClose();
        return;
      }

      if (ignoreSelector && target.closest(ignoreSelector)) {
        return;
      }

      onClose();
    }

    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [active, ignoreSelector, onClose]);
}
