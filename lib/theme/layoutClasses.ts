export const galleryShellClass = "mx-auto w-full max-w-4xl lg:max-w-5xl";

export const galleryGridClass =
  "nikari-gallery-grid grid auto-rows-auto grid-cols-4 items-start gap-1.5 sm:gap-2 lg:grid-cols-5 lg:gap-2.5";

export const GALLERY_GRID_COLUMN_COUNTS = [4, 5] as const;

/** Card lift on hover — container scales, not the image. See globals.css `.public-interactive-card`. */
export const publicInteractiveCardClass = "public-interactive-card";

/** @deprecated Use publicInteractiveCardClass */
export const photoClickableCardHoverClass = publicInteractiveCardClass;
