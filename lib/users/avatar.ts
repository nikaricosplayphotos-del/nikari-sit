export const AVATAR_ZOOM_MIN = 1;
export const AVATAR_ZOOM_MAX = 3;
export const AVATAR_ZOOM_DEFAULT = 1;
export const AVATAR_CROP_DEFAULT = 0.5;

export type UserAvatarCrop = {
  cropX: number;
  cropY: number;
  zoom: number;
};

export type UserAvatarImage = UserAvatarCrop & {
  src: string;
};

export function clampAvatarCrop(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function clampAvatarZoom(value: number) {
  return Math.min(AVATAR_ZOOM_MAX, Math.max(AVATAR_ZOOM_MIN, value));
}

export function normalizeAvatarCrop(input?: Partial<UserAvatarCrop> | null): UserAvatarCrop {
  return {
    cropX: clampAvatarCrop(input?.cropX ?? AVATAR_CROP_DEFAULT),
    cropY: clampAvatarCrop(input?.cropY ?? AVATAR_CROP_DEFAULT),
    zoom: clampAvatarZoom(input?.zoom ?? AVATAR_ZOOM_DEFAULT)
  };
}

export function getAvatarImageStyle(crop: UserAvatarCrop) {
  return {
    objectPosition: `${crop.cropX * 100}% ${crop.cropY * 100}%`,
    transform: `scale(${crop.zoom})`,
    transformOrigin: `${crop.cropX * 100}% ${crop.cropY * 100}%`
  } as const;
}
