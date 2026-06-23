import type { CosplayImageViewportState } from "./types";

export const DEFAULT_IMAGE_VIEWPORT: CosplayImageViewportState = {
  zoom: 1,
  panX: 0,
  panY: 0,
  fitMode: "fit"
};

export function getImageViewport(
  viewports: Record<string, CosplayImageViewportState> | undefined,
  imageId: string
): CosplayImageViewportState {
  return viewports?.[imageId] ?? DEFAULT_IMAGE_VIEWPORT;
}

export function isDefaultViewport(viewport: CosplayImageViewportState) {
  return (
    viewport.zoom === DEFAULT_IMAGE_VIEWPORT.zoom &&
    viewport.panX === DEFAULT_IMAGE_VIEWPORT.panX &&
    viewport.panY === DEFAULT_IMAGE_VIEWPORT.panY &&
    viewport.fitMode === DEFAULT_IMAGE_VIEWPORT.fitMode
  );
}

export function viewportTransformStyle(viewport: CosplayImageViewportState) {
  return {
    transform: `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.zoom})`,
    transformOrigin: "center center"
  } as const;
}

export function imageFitClass(fitMode: CosplayImageViewportState["fitMode"] = "fit") {
  switch (fitMode) {
    case "fill":
      return "h-full w-full object-cover";
    case "original":
      return "max-h-none max-w-none object-none";
    case "free":
    case "fit":
    default:
      return "h-full w-full object-contain";
  }
}
