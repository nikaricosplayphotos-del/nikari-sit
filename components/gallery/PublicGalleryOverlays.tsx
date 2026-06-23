"use client";

import { Lightbox } from "@/components/gallery/Lightbox";
import { SelectionBar } from "@/components/gallery/SelectionBar";

export function PublicGalleryOverlays() {
  return (
    <>
      <Lightbox />
      <SelectionBar />
    </>
  );
}
