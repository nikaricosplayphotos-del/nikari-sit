import type { Photo } from "@/lib/types";
import { PHOTO_CARD_ASPECT_CLASS, PHOTO_CARD_LANDSCAPE_SHELL_CLASS } from "@/lib/photos/constants";

const DEFAULT_ASPECT_RATIO = 2 / 3;
const LIGHTBOX_HEIGHT_CAP_PX = 860;
const LIGHTBOX_PORTRAIT_HEIGHT_CAP_PX = 760;
const LIGHTBOX_MOBILE_PORTRAIT_MAX_HEIGHT = "min(calc(100dvh - 14rem), 52dvh)";
const LIGHTBOX_MOBILE_LANDSCAPE_MAX_HEIGHT = "min(calc(100dvh - 14rem), 42dvh)";
const LIGHTBOX_MOBILE_MAX_WIDTH = "92vw";

export type LightboxViewerLayoutOptions = {
  mobile?: boolean;
};

export function getPhotoAspectRatio(photo: Pick<Photo, "width" | "height">) {
  if (photo.width && photo.height && photo.width > 0 && photo.height > 0) {
    return photo.width / photo.height;
  }

  return DEFAULT_ASPECT_RATIO;
}

export function getPhotoAspectStyle(photo: Pick<Photo, "width" | "height">): { aspectRatio: string } {
  if (photo.width && photo.height && photo.width > 0 && photo.height > 0) {
    return { aspectRatio: `${photo.width} / ${photo.height}` };
  }

  return { aspectRatio: "2 / 3" };
}

export function isLandscapePhoto(photo: Pick<Photo, "width" | "height">) {
  return getPhotoAspectRatio(photo) > 1;
}

/** Portrait cards use a uniform 2:3 slot; landscape spans full row on mobile, two columns on desktop. */
export function getPhotoCardShellLayout(photo: Pick<Photo, "width" | "height">) {
  if (isLandscapePhoto(photo)) {
    return {
      landscape: true as const,
      aspectStyle: undefined,
      shellClass: PHOTO_CARD_LANDSCAPE_SHELL_CLASS,
      gridClass: "col-span-2 self-start",
      objectFit: "cover" as const
    };
  }

  return {
    landscape: false as const,
    aspectStyle: undefined,
    shellClass: PHOTO_CARD_ASPECT_CLASS,
    gridClass: "",
    objectFit: "cover" as const
  };
}

export function getLightboxViewerSlotStyle(
  photo: Pick<Photo, "width" | "height">,
  options?: LightboxViewerLayoutOptions
) {
  const ratio = getPhotoAspectRatio(photo);
  const aspectStyle = getPhotoAspectStyle(photo);

  if (options?.mobile) {
    const maxHeight = isLandscapePhoto(photo) ? LIGHTBOX_MOBILE_LANDSCAPE_MAX_HEIGHT : LIGHTBOX_MOBILE_PORTRAIT_MAX_HEIGHT;

    if (!isLandscapePhoto(photo)) {
      return {
        ...aspectStyle,
        height: maxHeight,
        width: "auto",
        maxWidth: LIGHTBOX_MOBILE_MAX_WIDTH
      } as const;
    }

    return {
      ...aspectStyle,
      width: LIGHTBOX_MOBILE_MAX_WIDTH,
      maxWidth: LIGHTBOX_MOBILE_MAX_WIDTH,
      maxHeight,
      height: "auto"
    } as const;
  }

  if (!isLandscapePhoto(photo)) {
    return {
      ...aspectStyle,
      height: `min(calc(100dvh - 7.75rem), ${LIGHTBOX_PORTRAIT_HEIGHT_CAP_PX}px)`,
      width: "auto",
      maxWidth: "100%"
    } as const;
  }

  const maxHeight = `min(calc(100dvh - 7.75rem), ${LIGHTBOX_HEIGHT_CAP_PX}px)`;

  return {
    height: maxHeight,
    maxHeight,
    width: `calc(${maxHeight} * ${ratio.toFixed(6)})`,
    maxWidth: "100%"
  } as const;
}

export function getLightboxViewerSlotClass(
  photo: Pick<Photo, "width" | "height">,
  options?: LightboxViewerLayoutOptions
) {
  const shared = options?.mobile
    ? "relative mx-auto shrink-0 overflow-hidden max-w-[92vw]"
    : "relative mx-auto shrink-0 overflow-hidden max-h-[min(calc(100dvh-7.75rem),860px)] lg:max-h-[min(calc(100dvh-6.5rem),860px)]";

  if (isLandscapePhoto(photo)) {
    return options?.mobile ? `${shared} w-full` : `${shared} w-auto max-w-full`;
  }

  return `${shared} w-auto max-w-full`;
}

export function getLightboxViewerFrameClass(
  photo: Pick<Photo, "width" | "height">,
  options?: LightboxViewerLayoutOptions
) {
  if (options?.mobile) {
    return isLandscapePhoto(photo) ? "w-full max-w-[92vw]" : "w-fit max-w-[92vw]";
  }

  if (isLandscapePhoto(photo)) {
    return "w-fit max-w-full";
  }

  return LIGHTBOX_VIEWER_FRAME_CLASS;
}

export function getPhotoPageViewerSlotStyle(photo: Pick<Photo, "width" | "height">) {
  const ratio = getPhotoAspectRatio(photo);

  return {
    ...getPhotoAspectStyle(photo),
    width: `min(100%, calc(80vh * ${ratio.toFixed(6)}))`,
    maxWidth: "100%"
  } as const;
}

export const LIGHTBOX_VIEWER_SLOT_CLASS =
  "relative mx-auto w-auto max-w-full shrink-0 overflow-hidden max-h-[min(calc(100dvh-7.75rem),860px)] lg:max-h-[min(calc(100dvh-6.5rem),860px)]";

export const PHOTO_PAGE_VIEWER_SLOT_CLASS = "relative mx-auto h-[80vh] w-auto max-w-full overflow-hidden";

export const LIGHTBOX_VIEWER_FRAME_CLASS = "w-fit max-w-full";

export const PHOTO_PAGE_VIEWER_FRAME_CLASS = "mx-auto w-fit max-w-full";
