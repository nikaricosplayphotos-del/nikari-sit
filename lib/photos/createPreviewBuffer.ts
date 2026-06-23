import {
  PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE,
  PHOTO_PREVIEW_JPEG_QUALITY,
  PHOTO_PREVIEW_MAX_SIDE
} from "@/lib/photos/constants";
import { createImageVariantBuffer } from "@/lib/photos/createImageVariantBuffer";
import { isLandscapePhoto } from "@/lib/photos/viewerLayout";

type CreatePreviewBufferOptions = {
  width?: number | null;
  height?: number | null;
  maxSide?: number;
};

export function resolvePreviewMaxSide(options?: CreatePreviewBufferOptions) {
  if (options?.maxSide) {
    return options.maxSide;
  }

  const width = options?.width;
  const height = options?.height;

  if (width != null && height != null && isLandscapePhoto({ width, height })) {
    return PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE;
  }

  return PHOTO_PREVIEW_MAX_SIDE;
}

export async function createPreviewBuffer(input: Buffer, options?: CreatePreviewBufferOptions) {
  return createImageVariantBuffer(input, {
    maxSide: resolvePreviewMaxSide(options),
    quality: PHOTO_PREVIEW_JPEG_QUALITY
  });
}
