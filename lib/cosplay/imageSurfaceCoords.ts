export type ImageSurfaceSize = {
  width: number;
  height: number;
};

export function clampSurfaceCoord(value: number, max: number) {
  return Math.min(max, Math.max(0, value));
}

/** Map screen coordinates to annotation surface space (matches ImageAnnotationCanvas getPoint). */
export function clientToImageSurface(
  clientX: number,
  clientY: number,
  rect: DOMRectReadOnly | DOMRect,
  surface: ImageSurfaceSize
): { x: number; y: number } {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }

  return {
    x: clampSurfaceCoord(((clientX - rect.left) / rect.width) * surface.width, surface.width),
    y: clampSurfaceCoord(((clientY - rect.top) / rect.height) * surface.height, surface.height)
  };
}

/** Center a pin/marker exactly on surface coordinates using percentage + translate. */
export function imageSurfaceAnchorStyle(x: number, y: number, surface: ImageSurfaceSize) {
  const width = Math.max(1, surface.width);
  const height = Math.max(1, surface.height);

  return {
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
    transform: "translate(-50%, -50%)"
  } as const;
}
