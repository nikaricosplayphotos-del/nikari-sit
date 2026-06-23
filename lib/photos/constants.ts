export const PHOTO_UPLOADING_PLACEHOLDER = "/images/photo-uploading.svg";

/** Thumbnail — lado maior entre 600 e 1200px (grid). */
export const PHOTO_THUMB_MAX_SIDE = 960;
export const PHOTO_THUMB_JPEG_QUALITY = 82;

/** Preview — lado maior entre 1200 e 2500px (transição / lightbox). */
export const PHOTO_PREVIEW_MAX_SIDE = 2048;
export const PHOTO_PREVIEW_JPEG_QUALITY = 88;
export const PHOTO_PREVIEW_MAX_SIDE_MOBILE = 1280;
export const PHOTO_PREVIEW_MAX_SIDE_TABLET = 1680;
export const PHOTO_PREVIEW_MAX_SIDE_DESKTOP = 2048;

/** @deprecated Use PHOTO_PREVIEW_MAX_SIDE */
export const PHOTO_PREVIEW_MAX_WIDTH = PHOTO_PREVIEW_MAX_SIDE;

export const PHOTO_LARGE_SCREEN_MIN_WIDTH = 1024;

export const PHOTO_THUMB_QUALITY = 78;
export const PHOTO_PREVIEW_QUALITY = 88;
export const PHOTO_FULL_QUALITY = 92;

export const PHOTO_THUMB_SIZES = "(min-width: 1024px) 320px, (min-width: 640px) 280px, 32vw";
export const PHOTO_THUMB_SIZES_MOBILE = "(max-width: 640px) 44vw, 30vw";
/** Grid portrait cards — desktop HD preview (~2× card width for retina). */
export const PHOTO_CARD_PREVIEW_SIZES_DESKTOP = "(min-width: 1024px) 480px, (min-width: 640px) 480px, 44vw";
/** Home vitrine — preview HD em mobile e desktop (~2–3× card width para retina). */
export const PHOTO_VITRINE_PREVIEW_QUALITY = 90;
export const PHOTO_VITRINE_PREVIEW_SIZES =
  "(min-width: 1024px) 720px, (min-width: 640px) 560px, (max-width: 639px) 50vw";
/** Preview max side for landscape uploads (gallery on desktop). Portrait keeps PHOTO_PREVIEW_MAX_SIDE. */
export const PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE = 1800;
/** @deprecated Use PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE */
export const PHOTO_LANDSCAPE_CARD_MAX_SIDE_DESKTOP = PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE;
export const PHOTO_LANDSCAPE_PREVIEW_SIZES_DESKTOP = `${PHOTO_LANDSCAPE_PREVIEW_MAX_SIDE}px`;
export const PHOTO_THUMB_SIZES_LANDSCAPE_CARD =
  "(min-width: 1024px) 520px, (min-width: 640px) 520px, (max-width: 639px) 44vw";
export const PHOTO_PREVIEW_SIZES_MOBILE = "(max-width: 640px) 100vw, 1280px";
export const PHOTO_PREVIEW_SIZES_TABLET = "(max-width: 1024px) 100vw, 1680px";
export const PHOTO_PREVIEW_SIZES_DESKTOP = "(max-width: 1536px) 100vw, 2048px";
/** @deprecated Use getAdaptivePreviewSizes() */
export const PHOTO_PREVIEW_SIZES = PHOTO_PREVIEW_SIZES_DESKTOP;
/** Lightbox / viewer — full original, sem downscale do otimizador. */
export const PHOTO_VIEWER_SIZES = "(max-width: 1024px) 100vw, 3840px";

export const PHOTO_CARD_ASPECT_CLASS = "aspect-[2/3]";
/** 2 colunas na grade — mesma altura visual que retrato (2:3 em 1 col ≈ 4:3 em 2 cols). */
export const PHOTO_CARD_LANDSCAPE_SHELL_CLASS = "photo-card-landscape-shell";
export const ALBUM_COVER_QUALITY = 62;
export const ALBUM_COVER_SIZES = "(min-width: 1024px) 320px, (min-width: 640px) 28vw, 30vw";
export const ADMIN_ALBUM_COVER_QUALITY = 95;
export const ADMIN_ALBUM_COVER_SIZES = "(min-width: 1280px) 560px, (min-width: 1024px) 480px, 320px";
/** Admin vitrine picker — sharper than public grid; 2× the card width on large screens. */
export const ADMIN_VITRINE_PICKER_QUALITY = 95;
export const ADMIN_VITRINE_PICKER_SIZES =
  "(min-width: 1280px) 560px, (min-width: 768px) 420px, (min-width: 640px) 360px, 50vw";

export function isUploadingPlaceholderUrl(url: string | null | undefined) {
  return url === PHOTO_UPLOADING_PLACEHOLDER;
}

export function isPublicPhotoUrl(url: string | null | undefined) {
  return Boolean(url && !isUploadingPlaceholderUrl(url));
}
