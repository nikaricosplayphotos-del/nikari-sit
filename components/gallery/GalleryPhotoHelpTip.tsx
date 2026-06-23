"use client";

import { InlineHelpTip } from "@/components/gallery/InlineHelpTip";

type GalleryPhotoHelpTipProps = {
  className?: string;
};

export function GalleryPhotoHelpTip({ className = "" }: GalleryPhotoHelpTipProps) {
  return (
    <InlineHelpTip
      className={className}
      ariaLabel="Como ver e baixar fotos"
      title="Fotos e download"
    >
      <ul className="space-y-1.5">
        <li>Toque ou clique em uma foto para abrir o visualizador.</li>
        <li>Ative &quot;Selecionar fotos&quot; para marcar várias imagens.</li>
        <li>Com fotos marcadas, use a barra inferior para baixar em lote (ZIP ou arquivos individuais).</li>
      </ul>
    </InlineHelpTip>
  );
}
