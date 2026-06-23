"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject
} from "react";

type PendingTimeout = {
  callback: () => void;
  deadline: number;
  timerId: ReturnType<typeof setTimeout> | null;
};

type CelestialLilyAnimationContextValue = {
  isPaused: boolean;
  hasEnteredView: boolean;
  scheduleTimeout: (callback: () => void, delayMs: number) => () => void;
};

const CelestialLilyAnimationContext = createContext<CelestialLilyAnimationContextValue | null>(null);

function usePausableTimeoutScheduler(isPaused: boolean) {
  const pendingRef = useRef<PendingTimeout[]>([]);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const arm = useCallback((entry: PendingTimeout) => {
    const ms = Math.max(0, entry.deadline - Date.now());
    entry.timerId = setTimeout(() => {
      entry.timerId = null;
      pendingRef.current = pendingRef.current.filter((item) => item !== entry);
      entry.callback();
    }, ms);
  }, []);

  const pauseAll = useCallback(() => {
    pendingRef.current.forEach((entry) => {
      if (entry.timerId !== null) {
        clearTimeout(entry.timerId);
        entry.timerId = null;
      }
    });
  }, []);

  const resumeAll = useCallback(() => {
    pendingRef.current.forEach((entry) => {
      if (entry.timerId === null) {
        arm(entry);
      }
    });
  }, [arm]);

  useEffect(() => {
    if (isPaused) {
      pauseAll();
    } else {
      resumeAll();
    }
  }, [isPaused, pauseAll, resumeAll]);

  const scheduleTimeout = useCallback(
    (callback: () => void, delayMs: number) => {
      const entry: PendingTimeout = {
        callback,
        deadline: Date.now() + delayMs,
        timerId: null
      };
      pendingRef.current.push(entry);

      if (!isPausedRef.current) {
        arm(entry);
      }

      return () => {
        if (entry.timerId !== null) {
          clearTimeout(entry.timerId);
        }
        pendingRef.current = pendingRef.current.filter((item) => item !== entry);
      };
    },
    [arm]
  );

  useEffect(() => {
    return () => {
      pendingRef.current.forEach((entry) => {
        if (entry.timerId !== null) {
          clearTimeout(entry.timerId);
        }
      });
      pendingRef.current = [];
    };
  }, []);

  return scheduleTimeout;
}

export function CelestialLilyAnimationProvider({
  isPaused,
  hasEnteredView,
  children
}: {
  isPaused: boolean;
  hasEnteredView: boolean;
  children: ReactNode;
}) {
  const scheduleTimeout = usePausableTimeoutScheduler(isPaused);

  return (
    <CelestialLilyAnimationContext.Provider value={{ isPaused, hasEnteredView, scheduleTimeout }}>
      {children}
    </CelestialLilyAnimationContext.Provider>
  );
}

export function useCelestialLilyAnimationPause() {
  const context = useContext(CelestialLilyAnimationContext);

  const scheduleTimeout = useCallback((callback: () => void, delayMs: number) => {
    if (context) {
      return context.scheduleTimeout(callback, delayMs);
    }

    const timerId = setTimeout(callback, delayMs);
    return () => clearTimeout(timerId);
  }, [context]);

  return {
    isPaused: context?.isPaused ?? false,
    hasEnteredView: context?.hasEnteredView ?? true,
    scheduleTimeout
  };
}

/** Observa viewport — pausa só após sair da tela (com atraso), retoma imediato ao voltar. */
export function useCelestialLilyViewportPause<T extends Element>(): {
  ref: RefObject<T | null>;
  isPaused: boolean;
  isInView: boolean;
  hasEnteredView: boolean;
} {
  const ref = useRef<T | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [isPausedForViewport, setIsPausedForViewport] = useState(true);
  const [documentHidden, setDocumentHidden] = useState(false);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    const syncDocumentHidden = () => {
      setDocumentHidden(document.visibilityState === "hidden");
    };

    syncDocumentHidden();
    document.addEventListener("visibilitychange", syncDocumentHidden);

    return () => {
      document.removeEventListener("visibilitychange", syncDocumentHidden);
    };
  }, []);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      setHasEnteredView(true);
      setIsPausedForViewport(false);
      return;
    }

    const clearLeaveTimer = () => {
      if (leaveTimerRef.current !== null) {
        clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          clearLeaveTimer();
          setHasEnteredView(true);
          setIsInView(true);
          setIsPausedForViewport(false);
          return;
        }

        setIsInView(false);

        if (leaveTimerRef.current !== null) {
          return;
        }

        leaveTimerRef.current = setTimeout(() => {
          setIsPausedForViewport(true);
          leaveTimerRef.current = null;
        }, 400);
      },
      { root: null, threshold: 0.05, rootMargin: "80px 0px" }
    );

    observer.observe(node);

    return () => {
      clearLeaveTimer();
      observer.disconnect();
    };
  }, []);

  return {
    ref,
    isPaused: isPausedForViewport || documentHidden,
    isInView,
    hasEnteredView
  };
}

export const CELESTIAL_LILY_ANIMATIONS_PAUSED_CLASS = "cl-lily-animations-paused";
