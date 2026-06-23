import {
  PHOTO_LARGE_SCREEN_MIN_WIDTH,
  PHOTO_PREVIEW_MAX_SIDE_DESKTOP,
  PHOTO_PREVIEW_MAX_SIDE_MOBILE,
  PHOTO_PREVIEW_MAX_SIDE_TABLET,
  PHOTO_PREVIEW_SIZES_DESKTOP,
  PHOTO_PREVIEW_SIZES_MOBILE,
  PHOTO_PREVIEW_SIZES_TABLET
} from "@/lib/photos/constants";

export function getAdaptivePreviewMaxSide(viewportWidth: number) {
  if (viewportWidth < 640) {
    return PHOTO_PREVIEW_MAX_SIDE_MOBILE;
  }

  if (viewportWidth < PHOTO_LARGE_SCREEN_MIN_WIDTH) {
    return PHOTO_PREVIEW_MAX_SIDE_TABLET;
  }

  return PHOTO_PREVIEW_MAX_SIDE_DESKTOP;
}

export function getAdaptivePreviewSizes(viewportWidth: number) {
  if (viewportWidth < 640) {
    return PHOTO_PREVIEW_SIZES_MOBILE;
  }

  if (viewportWidth < PHOTO_LARGE_SCREEN_MIN_WIDTH) {
    return PHOTO_PREVIEW_SIZES_TABLET;
  }

  return PHOTO_PREVIEW_SIZES_DESKTOP;
}
