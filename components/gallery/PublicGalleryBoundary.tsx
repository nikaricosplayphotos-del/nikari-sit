"use client";

import dynamic from "next/dynamic";
import { useContext, type ReactNode } from "react";
import { LightboxContext, LightboxProvider } from "@/contexts/LightboxContext";
import {
  PhotoSelectionProvider,
  PhotoSelectionStoreContext
} from "@/contexts/PhotoSelectionContext";

const PublicGalleryOverlays = dynamic(
  () => import("@/components/gallery/PublicGalleryOverlays").then((mod) => mod.PublicGalleryOverlays),
  { ssr: false }
);

export function PublicGalleryBoundary({ children }: { children: ReactNode }) {
  const hasLightbox = useContext(LightboxContext) !== null;
  const hasSelection = useContext(PhotoSelectionStoreContext) !== null;

  if (hasLightbox && hasSelection) {
    return <>{children}</>;
  }

  return (
    <PhotoSelectionProvider>
      <LightboxProvider>
        {children}
        <PublicGalleryOverlays />
      </LightboxProvider>
    </PhotoSelectionProvider>
  );
}
