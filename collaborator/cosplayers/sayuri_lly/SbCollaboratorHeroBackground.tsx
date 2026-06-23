"use client";

import { useState } from "react";

type SbCollaboratorHeroBackgroundProps = {
  src: string;
  alt: string;
  objectPosition?: string;
};

/**
 * Banner opcional do card Colaborador. Usa <img> nativo para não acionar o otimizador
 * do Next quando o arquivo ainda não existe em /public/collaborator/…/profile.png.
 */
export function SbCollaboratorHeroBackground({ src, alt, objectPosition = "52% 50%" }: SbCollaboratorHeroBackgroundProps) {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return null;
  }

  return (
    <div className="sb-collaborator-card__hero" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        decoding="async"
        className="sb-collaborator-card__hero-img"
        style={{ objectPosition }}
        onError={() => setVisible(false)}
      />
    </div>
  );
}
