"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  COSPLAY_PROJECT_ONBOARDING_STEPS,
  getOnboardingStorageKey
} from "@/lib/cosplay/cosplayHelpContent";
import { cosplayButtonClass } from "./cosplayUi";

type CosplayProjectOnboardingTourProps = {
  projectId: string;
  onTabChange?: (tab: "visao-geral" | "construcao" | "referencias" | "tarefas") => void;
};

const OVERLAY_CLASS = "fixed z-[300] bg-black/70";
const SPOTLIGHT_PAD = 4;

function TourSpotlight({ rect, onDismiss }: { rect: DOMRect; onDismiss: () => void }) {
  const top = Math.max(0, rect.top - SPOTLIGHT_PAD);
  const left = Math.max(0, rect.left - SPOTLIGHT_PAD);
  const width = rect.width + SPOTLIGHT_PAD * 2;
  const height = rect.height + SPOTLIGHT_PAD * 2;
  const bottom = top + height;
  const right = left + width;

  return (
    <>
      <button type="button" className={`${OVERLAY_CLASS} inset-x-0 top-0`} style={{ height: top }} aria-label="Fechar tour" onClick={onDismiss} />
      <button
        type="button"
        className={`${OVERLAY_CLASS} inset-x-0 bottom-0`}
        style={{ top: bottom }}
        aria-label="Fechar tour"
        onClick={onDismiss}
      />
      <button
        type="button"
        className={OVERLAY_CLASS}
        style={{ top, left: 0, width: left, height }}
        aria-label="Fechar tour"
        onClick={onDismiss}
      />
      <button
        type="button"
        className={OVERLAY_CLASS}
        style={{ top, left: right, right: 0, height }}
        aria-label="Fechar tour"
        onClick={onDismiss}
      />
      <div
        className="pointer-events-none fixed z-[301] rounded-xl ring-2 ring-[#ffb7d5]/75"
        style={{ top, left, width, height }}
        aria-hidden
      />
    </>
  );
}

export function CosplayProjectOnboardingTour({ projectId, onTabChange }: CosplayProjectOnboardingTourProps) {
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const step = COSPLAY_PROJECT_ONBOARDING_STEPS[stepIndex];
  const storageKey = getOnboardingStorageKey(projectId);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(storageKey) === "done") return;
    const timer = window.setTimeout(() => setActive(true), 600);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    function handleRestart(event: Event) {
      const detail = (event as CustomEvent<{ projectId: string }>).detail;
      if (detail?.projectId !== projectId) return;
      setStepIndex(0);
      setActive(true);
    }

    window.addEventListener("cosplay-restart-onboarding", handleRestart);
    return () => window.removeEventListener("cosplay-restart-onboarding", handleRestart);
  }, [projectId]);

  useEffect(() => {
    if (!active || !step) return;

    if (step.tab) {
      onTabChange?.(step.tab);
    }

    function updateRect() {
      const el = document.querySelector(step.target);
      if (el) {
        setRect(el.getBoundingClientRect());
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else if (step.skipIfMissing) {
        setRect(null);
      } else {
        setRect(null);
      }
    }

    const timer = window.setTimeout(updateRect, step.tab ? 120 : 0);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [active, onTabChange, step]);

  function finish() {
    window.localStorage.setItem(storageKey, "done");
    setActive(false);
  }

  function next() {
    if (stepIndex >= COSPLAY_PROJECT_ONBOARDING_STEPS.length - 1) {
      finish();
      return;
    }

    let nextIndex = stepIndex + 1;
    while (nextIndex < COSPLAY_PROJECT_ONBOARDING_STEPS.length) {
      const candidate = COSPLAY_PROJECT_ONBOARDING_STEPS[nextIndex];
      if (!candidate?.skipIfMissing || document.querySelector(candidate.target)) {
        break;
      }
      nextIndex += 1;
    }

    if (nextIndex >= COSPLAY_PROJECT_ONBOARDING_STEPS.length) {
      finish();
      return;
    }

    setStepIndex(nextIndex);
  }

  if (!active || !step || typeof document === "undefined") {
    return null;
  }

  const cardStyle = rect
    ? {
        top: Math.min(rect.bottom + 12, window.innerHeight - 220),
        left: Math.max(12, Math.min(rect.left, window.innerWidth - 320 - 12)),
        width: Math.min(320, window.innerWidth - 24)
      }
    : {
        top: "50%",
        left: "50%",
        width: Math.min(320, window.innerWidth - 24),
        transform: "translate(-50%, -50%)"
      };

  return createPortal(
    <div className="fixed inset-0 z-[300]">
      {rect ? (
        <TourSpotlight rect={rect} onDismiss={finish} />
      ) : (
        <button type="button" className={`${OVERLAY_CLASS} inset-0`} aria-label="Fechar tour" onClick={finish} />
      )}
      <div
        className="fixed z-[302] w-[calc(100vw-1.5rem)] max-w-[20rem] rounded-2xl border border-[#ffb7d5]/25 bg-[#120812]/98 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.55)] max-sm:left-3 max-sm:right-3 sm:p-5"
        style={cardStyle}
        role="dialog"
        aria-labelledby="cosplay-tour-title"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ffb7d5]/70">
          Tour · {stepIndex + 1}/{COSPLAY_PROJECT_ONBOARDING_STEPS.length}
        </p>
        <h2 id="cosplay-tour-title" className=" mt-2 text-lg font-semibold text-foreground">
          {step.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">{step.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className={cosplayButtonClass} onClick={next}>
            {stepIndex >= COSPLAY_PROJECT_ONBOARDING_STEPS.length - 1 ? "Concluir" : "Próximo"}
          </button>
          <button
            type="button"
            className="rounded-lg px-3 py-2 text-xs text-foreground/45 transition hover:text-foreground/70"
            onClick={finish}
          >
            Pular tour
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
