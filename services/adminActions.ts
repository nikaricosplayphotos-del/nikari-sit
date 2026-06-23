"use server";

import { redirect } from "next/navigation";
import { revalidateAdminMetrics, revalidatePublicSiteViews } from "@/lib/cache/siteRevalidation";
import { DuplicateAlbumPhotoError } from "@/lib/admin/uploadErrors";
import { toFileNameTag } from "@/lib/photos/fileNameTag";
import { uploadImageToB2, uploadImageWithPreviewToB2 } from "@/lib/b2/upload";
import type { EventStatus, EventType } from "@/lib/types";
import { requireAdmin } from "@/services/authService";
import { createEvent, deleteEvent, updateEventCoverFromPhoto, updateEventDetails, updateEventStatus } from "@/services/eventService";
import { parseTagsInput } from "@/lib/photos/tags";
import type { BulkPhotoMetadataUpdate, PhotoMetadataUpdate } from "@/lib/types";
import { ensureGroupTag, GROUP_COSPLAYER_NAME } from "@/lib/photos/groupPhoto";
import { dedupeTags } from "@/lib/photos/tags";
import {
  bulkUpdatePhotosMetadata,
  createPhoto,
  deletePhoto,
  findDuplicatePhotoInAlbum,
  getTagSuggestions,
  mergeTagsAcrossPhotos,
  renameTagAcrossPhotos,
  updatePhotoAfterUpload,
  updatePhotoMetadata,
  updateVitrinePhoto
} from "@/services/photoService";
import { reorderAlbumPhotos } from "@/services/photos/albumOrderOps";
import { updateAdminSetting } from "@/services/adminSettingsService";
import { setMaintenanceEnabled } from "@/services/siteSettingsService";
import { revalidateMaintenanceViews } from "@/lib/maintenance/revalidation";

import { isUploadingPlaceholderUrl, PHOTO_UPLOADING_PLACEHOLDER } from "@/lib/photos/constants";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { VITRINE_MAX_PHOTOS } from "@/lib/photos/vitrine";
import { countVitrineIncludedPhotos } from "@/services/photos/vitrineOps";

function parseTags(value: FormDataEntryValue | null) {
  if (!value || typeof value !== "string") {
    return [];
  }

  return parseTagsInput(value);
}

export async function preparePhotoUploadAction(input: {
  title: string;
  fileName: string;
  eventId?: string;
  tags?: string[];
  isGroupPhoto?: boolean;
}) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const eventId = input.eventId?.trim() || null;

  if (eventId) {
    const duplicate = await findDuplicatePhotoInAlbum(eventId, input.fileName);

    if (duplicate) {
      throw new DuplicateAlbumPhotoError(input.fileName);
    }
  }

  let tags = dedupeTags([...(input.tags ?? []), toFileNameTag(input.fileName)]);

  if (input.isGroupPhoto) {
    tags = ensureGroupTag(tags);
  }

  const photo = await createPhoto({
    url: PHOTO_UPLOADING_PLACEHOLDER,
    previewUrl: PHOTO_UPLOADING_PLACEHOLDER,
    b2Key: `pending/${crypto.randomUUID()}`,
    title: input.title,
    eventId,
    tags,
    metadata: input.isGroupPhoto ? { cosplayer: GROUP_COSPLAYER_NAME } : undefined
  });

  revalidatePublicSiteViews();

  return photo;
}

export async function cleanupFailedPhotoAction(photoId: string) {
  const admin = await requireAdmin();

  if (!admin || !photoId) {
    return;
  }

  const supabase = createServiceRoleClient();
  const { data } = await supabase.from("photos").select("url").eq("id", photoId).maybeSingle();

  if (data?.url && isUploadingPlaceholderUrl(data.url)) {
    await deletePhoto(photoId).catch(() => undefined);
    revalidatePublicSiteViews();
  }
}

export async function finalizePhotoUploadAction(photoId: string, formData: FormData) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const file = formData.get("file");

  const hasUploadableFile =
    (typeof File !== "undefined" && file instanceof File) ||
    (typeof Blob !== "undefined" && file instanceof Blob);

  if (!hasUploadableFile) {
    throw new Error("Dados de upload inválidos.");
  }

  const fileName = file instanceof File ? file.name : "image.jpg";
  const supabase = createServiceRoleClient();
  const { data: currentPhoto } = await supabase.from("photos").select("event_id").eq("id", photoId).maybeSingle();

  if (currentPhoto?.event_id) {
    const duplicate = await findDuplicatePhotoInAlbum(currentPhoto.event_id, fileName, photoId);

    if (duplicate) {
      await deletePhoto(photoId).catch(() => undefined);
      throw new DuplicateAlbumPhotoError(fileName);
    }
  }

  try {
    const uploaded = await uploadImageWithPreviewToB2(file);
    const photo = await updatePhotoAfterUpload(photoId, {
      url: uploaded.url,
      b2Key: uploaded.fileName,
      previewUrl: uploaded.previewUrl,
      thumbnailKey: null,
      width: uploaded.width,
      height: uploaded.height,
      file_size_bytes: uploaded.file_size_bytes
    });

    revalidatePublicSiteViews();

    return photo;
  } catch (error) {
    await deletePhoto(photoId).catch(() => undefined);
    throw error;
  }
}

export async function uploadPhotoAction(formData: FormData) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const file = formData.get("file");
  const title = formData.get("title");
  const eventId = formData.get("eventId");

  const hasUploadableFile =
    (typeof File !== "undefined" && file instanceof File) ||
    (typeof Blob !== "undefined" && file instanceof Blob);

  if (!hasUploadableFile || typeof title !== "string") {
    throw new Error("Dados de upload inválidos.");
  }

  const fileName = file instanceof File ? file.name : "image.jpg";
  const resolvedEventId = typeof eventId === "string" && eventId ? eventId : null;

  if (resolvedEventId) {
    const duplicate = await findDuplicatePhotoInAlbum(resolvedEventId, fileName);

    if (duplicate) {
      throw new DuplicateAlbumPhotoError(fileName);
    }
  }

  const uploaded = await uploadImageWithPreviewToB2(file);
  const tags = [...parseTags(formData.get("tags")), toFileNameTag(fileName)];

  const photo = await createPhoto({
    url: uploaded.url,
    previewUrl: uploaded.previewUrl,
    b2Key: uploaded.fileName,
    thumbnailKey: null,
    title,
    eventId: resolvedEventId,
    tags,
    width: uploaded.width,
    height: uploaded.height,
    file_size_bytes: uploaded.file_size_bytes
  });

  revalidatePublicSiteViews();

  return photo;
}

export async function createEventAction(input: {
  name: string;
  type: EventType;
  status: EventStatus;
  eventDate?: string;
  coverImage?: string;
}) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const eventName = input.name.trim();

  if (!eventName) {
    throw new Error("Informe um nome para o álbum.");
  }

  if (input.type !== "eventos" && input.type !== "ensaios") {
    throw new Error("Dados do álbum inválidos.");
  }

  if (input.status !== "published" && input.status !== "coming_soon") {
    throw new Error("Dados do álbum inválidos.");
  }

  await createEvent({
    name: eventName,
    coverImage: input.coverImage ?? "",
    type: input.type,
    status: input.status,
    eventDate: input.eventDate ?? ""
  });

  revalidatePublicSiteViews();
}

export async function uploadCoverImageAction(formData: FormData) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const file = formData.get("file");

  if (!(file instanceof File) || file.size <= 0) {
    throw new Error("Selecione uma imagem de capa válida.");
  }

  const uploaded = await uploadImageToB2(file);

  return {
    url: uploaded.url
  };
}

export async function updateEventStatusAction(eventId: string, status: EventStatus) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!eventId || (status !== "published" && status !== "coming_soon")) {
    throw new Error("Dados do álbum inválidos.");
  }

  await updateEventStatus(eventId, status);
  revalidatePublicSiteViews();
}

export async function updateEventDetailsAction(
  eventId: string,
  input: {
    name?: string;
    eventDate?: string | null;
  }
) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!eventId) {
    throw new Error("Álbum inválido.");
  }

  const updates: {
    name?: string;
    eventDate?: string | null;
  } = {};

  if (typeof input.name === "string") {
    const trimmedName = input.name.trim();

    if (!trimmedName) {
      throw new Error("Informe um nome para o álbum.");
    }

    updates.name = trimmedName;
  }

  if (input.eventDate !== undefined) {
    updates.eventDate = input.eventDate || null;
  }

  if (!Object.keys(updates).length) {
    throw new Error("Nenhuma alteração informada.");
  }

  const updated = await updateEventDetails(eventId, updates);
  revalidatePublicSiteViews();

  return updated;
}

export async function updateEventCoverAction(eventId: string, coverImageUrl: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!eventId || !coverImageUrl) {
    throw new Error("Dados da capa inválidos.");
  }

  const updated = await updateEventCoverFromPhoto(eventId, coverImageUrl);
  revalidatePublicSiteViews();

  return updated;
}

export async function deletePhotoAction(photoId: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!photoId) {
    throw new Error("Foto inválida.");
  }

  const deleted = await deletePhoto(photoId);

  revalidatePublicSiteViews();

  return deleted;
}

export async function deletePhotosAction(photoIds: string[]) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const uniqueIds = Array.from(new Set(photoIds.filter(Boolean)));

  if (!uniqueIds.length) {
    throw new Error("Nenhuma foto selecionada.");
  }

  const deleted = [];

  for (const photoId of uniqueIds) {
    deleted.push(await deletePhoto(photoId));
  }

  revalidatePublicSiteViews();

  return deleted;
}

export async function updatePhotoMetadataAction(photoId: string, update: PhotoMetadataUpdate) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!photoId) {
    throw new Error("Foto inválida.");
  }

  const photo = await updatePhotoMetadata(photoId, update);

  revalidatePublicSiteViews();

  return photo;
}

export async function bulkUpdatePhotosMetadataAction(input: BulkPhotoMetadataUpdate) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const result = await bulkUpdatePhotosMetadata(input);

  revalidatePublicSiteViews();

  return result;
}

export async function getTagSuggestionsAction(query: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  return getTagSuggestions(query);
}

export async function deleteEventAction(eventId: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  if (!eventId) {
    throw new Error("Álbum inválido.");
  }

  await deleteEvent(eventId);
  revalidatePublicSiteViews();
}

export async function renameTagAction(fromTag: string, toTag: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const result = await renameTagAcrossPhotos(fromTag, toTag);
  revalidatePublicSiteViews();
  return result;
}

export async function mergeTagsAction(sourceTag: string, targetTag: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const result = await mergeTagsAcrossPhotos(sourceTag, targetTag);
  revalidatePublicSiteViews();
  return result;
}

export async function reorderAlbumPhotosAction(eventId: string, orderedPhotoIds: string[]) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  await reorderAlbumPhotos(eventId, orderedPhotoIds);
  revalidatePublicSiteViews();
}

export async function addPhotoToVitrineAction(photoId: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const currentCount = await countVitrineIncludedPhotos();

  if (currentCount >= VITRINE_MAX_PHOTOS) {
    throw new Error(`A vitrine aceita no máximo ${VITRINE_MAX_PHOTOS} fotos. Remova uma antes de adicionar outra.`);
  }

  await updateVitrinePhoto(photoId, { vitrine_included: true, vitrine_hidden: false });
  revalidatePublicSiteViews();
}

export async function removePhotoFromVitrineAction(photoId: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  await updateVitrinePhoto(photoId, {
    vitrine_included: false,
    vitrine_pinned: false,
    vitrine_order: null
  });
  revalidatePublicSiteViews();
}

export async function updateVitrinePhotoAction(
  photoId: string,
  update: { vitrine_pinned?: boolean; vitrine_order?: number | null; vitrine_hidden?: boolean }
) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const result = await updateVitrinePhoto(photoId, update);
  revalidatePublicSiteViews();
  return result;
}

export async function updateCursorComposerUsageAction(usedPercent: string) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  await updateAdminSetting("cursor_composer_usage_percent", usedPercent);
  revalidateAdminMetrics();
}

export async function setMaintenanceModeAction(enabled: boolean) {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  await setMaintenanceEnabled(enabled);
  revalidateMaintenanceViews();
}

export async function resetDownloadAnalyticsAction() {
  return resetAnalyticsAction();
}

export async function resetAnalyticsAction() {
  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const { resetPublicAnalytics } = await import("@/services/siteAnalytics");
  await resetPublicAnalytics();
  revalidateAdminMetrics();
}
