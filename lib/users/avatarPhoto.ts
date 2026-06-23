import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import { getPhotoPreviewUrl } from "@/lib/photos/urls";
import { normalizeAvatarCrop } from "@/lib/users/avatar";
import { createClient } from "@/lib/supabase/server";
import { getPhotosByCosplayerSlug } from "@/services/photoService";
import type { Photo, PublicUserProfile } from "@/lib/types";

export type UserAvatarPhotoOption = Pick<Photo, "id" | "preview_url" | "url" | "title">;

export type ResolvedUserAvatar = {
  photoId: string | null;
  crop: ReturnType<typeof normalizeAvatarCrop>;
  image: { src: string; cropX: number; cropY: number; zoom: number } | null;
};

export async function getAvatarPhotoById(photoId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("photos").select("id,url,preview_url,cosplayer").eq("id", photoId).maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as Pick<Photo, "id" | "url" | "preview_url" | "cosplayer">;
}

export async function resolveUserAvatar(profile: PublicUserProfile): Promise<ResolvedUserAvatar> {
  const crop = normalizeAvatarCrop({
    cropX: profile.avatar_crop_x ?? undefined,
    cropY: profile.avatar_crop_y ?? undefined,
    zoom: profile.avatar_crop_zoom ?? undefined
  });

  if (profile.avatar_image_url?.trim()) {
    return {
      photoId: profile.avatar_photo_id ?? null,
      crop,
      image: { src: profile.avatar_image_url.trim(), ...crop }
    };
  }

  if (!profile.avatar_photo_id) {
    return { photoId: null, crop, image: null };
  }

  const photo = await getAvatarPhotoById(profile.avatar_photo_id);

  if (!photo) {
    return { photoId: null, crop, image: null };
  }

  const src = getPhotoPreviewUrl(photo);

  if (!src) {
    return { photoId: profile.avatar_photo_id, crop, image: null };
  }

  return {
    photoId: profile.avatar_photo_id,
    crop,
    image: { src, ...crop }
  };
}

export async function listCosplayerPhotosForAvatar(slug: string, limit = 48): Promise<UserAvatarPhotoOption[]> {
  const photos = await getPhotosByCosplayerSlug(slug);

  return photos.slice(0, limit).map((photo) => ({
    id: photo.id,
    url: photo.url,
    preview_url: photo.preview_url,
    title: photo.title
  }));
}

export async function listCosplayerPhotosForAvatarEditor(
  slug: string,
  avatarPhotoId?: string | null,
  limit = 48
): Promise<UserAvatarPhotoOption[]> {
  const photos = await listCosplayerPhotosForAvatar(slug, limit);

  if (!avatarPhotoId || photos.some((photo) => photo.id === avatarPhotoId)) {
    return photos;
  }

  const currentPhoto = await getAvatarPhotoById(avatarPhotoId);

  if (!currentPhoto) {
    return photos;
  }

  return [
    {
      id: currentPhoto.id,
      url: currentPhoto.url,
      preview_url: currentPhoto.preview_url,
      title: ""
    },
    ...photos
  ];
}

export async function assertAvatarPhotoMatchesCosplayer(photoId: string, linkedSlug: string) {
  const photo = await getAvatarPhotoById(photoId);

  if (!photo) {
    throw new Error("Foto não encontrada.");
  }

  const photoSlug = cosplayerToSlug(photo.cosplayer ?? "");

  if (photoSlug !== linkedSlug.trim().toLowerCase()) {
    throw new Error("Esta foto não pertence ao cosplayer vinculado à sua conta.");
  }

  return photo;
}
