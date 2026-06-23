"use client";

import type { ReactNode } from "react";

type EffectLabPhotoCardShellProps = {
  variant: "present" | "mobile";
  children: ReactNode;
};

/** Simula o card de foto da vitrine (presente) ou no celular. */
export function EffectLabPhotoCardShell({ variant, children }: EffectLabPhotoCardShellProps) {
  if (variant === "mobile") {
    return (
      <div className="effect-lab-phone-mock">
        <div className="effect-lab-phone-mock__bezel" aria-hidden />
        <div className="effect-lab-phone-mock__screen">
          <article className="effect-lab-photo-card effect-lab-photo-card--mobile">
            <div className="effect-lab-photo-card__media">{children}</div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <article className="effect-lab-photo-card effect-lab-photo-card--present">
      <div className="effect-lab-photo-card__ribbon" aria-hidden>
        <span />
      </div>
      <div className="effect-lab-photo-card__media">{children}</div>
    </article>
  );
}
