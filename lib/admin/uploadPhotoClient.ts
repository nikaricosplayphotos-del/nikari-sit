import type { Photo } from "@/lib/types";
import type { UploadTier } from "@/lib/admin/uploadQueueConfig";
import { finalizePhotoUploadAction } from "@/services/adminActions";

type UploadPhotoMeta = {
  title: string;
  eventId?: string;
  tags?: string;
  photoId: string;
};

const SLOW_START_DELAY_MS = 900;

async function waitForSlowLane(getTier: () => UploadTier) {
  if (getTier() === "acelerado") {
    return;
  }

  const deadline = Date.now() + SLOW_START_DELAY_MS;

  while (Date.now() < deadline) {
    if (getTier() === "acelerado") {
      return;
    }

    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}

function buildFormData(file: File, meta: UploadPhotoMeta) {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("title", meta.title);
  formData.set("tags", meta.tags ?? "");

  if (meta.eventId) {
    formData.set("eventId", meta.eventId);
  }

  return formData;
}

export async function uploadPhotoWithTier(
  file: File,
  meta: UploadPhotoMeta,
  getTier: () => UploadTier
): Promise<Photo> {
  await waitForSlowLane(getTier);

  try {
    return await finalizePhotoUploadAction(meta.photoId, buildFormData(file, meta));
  } catch (error) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error("Conexão interrompida durante o upload. Tente novamente.");
    }

    throw error;
  }
}
