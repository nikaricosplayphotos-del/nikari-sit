import { getPhotoPreviewUrl } from "@/lib/photos/urls";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { DownloadNotification, Photo } from "@/lib/types";

type PhotoDownloadSnapshot = Pick<Photo, "id" | "title" | "url" | "preview_url">;

const EMPTY_NOTIFICATIONS = {
  notifications: [] as DownloadNotification[],
  unreadCount: 0
};

function isMissingDownloadNotificationsTable(message: string) {
  return /download_notifications/i.test(message) && /(does not exist|could not find|schema cache)/i.test(message);
}

function toNotificationRow(photo: PhotoDownloadSnapshot) {
  const previewUrl = getPhotoPreviewUrl(photo);

  return {
    photo_id: photo.id,
    photo_title: photo.title,
    preview_url: previewUrl || null
  };
}

export async function recordPhotoDownloads(photos: PhotoDownloadSnapshot[]) {
  if (!photos.length) {
    return;
  }

  const supabase = createServiceRoleClient();
  const rows = photos.map(toNotificationRow);
  const photoIds = photos.map((photo) => photo.id);

  const [{ error: insertError }, { error: incrementError }] = await Promise.all([
    supabase.from("download_notifications").insert(rows),
    supabase.rpc("increment_photo_downloads", { photo_ids: photoIds })
  ]);

  if (insertError) {
    console.error("download_notifications insert failed:", insertError.message);
  }

  if (incrementError) {
    console.error("increment_photo_downloads failed:", incrementError.message);
  }
}

export async function recordPhotoDownload(photo: PhotoDownloadSnapshot) {
  await recordPhotoDownloads([photo]);
}

export async function getDownloadNotifications(limit = 20) {
  const supabase = createServiceRoleClient();

  const [{ data: notifications, error }, { count, error: countError }] = await Promise.all([
    supabase
      .from("download_notifications")
      .select("id, photo_id, photo_title, preview_url, created_at, read_at")
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase
      .from("download_notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null)
  ]);

  if (error) {
    if (isMissingDownloadNotificationsTable(error.message)) {
      return EMPTY_NOTIFICATIONS;
    }

    throw new Error(error.message);
  }

  if (countError) {
    if (isMissingDownloadNotificationsTable(countError.message)) {
      return EMPTY_NOTIFICATIONS;
    }

    throw new Error(countError.message);
  }

  return {
    notifications: (notifications ?? []) as DownloadNotification[],
    unreadCount: count ?? 0
  };
}

export async function markDownloadNotificationsRead(options: { ids?: string[]; all?: boolean }) {
  const supabase = createServiceRoleClient();
  const readAt = new Date().toISOString();

  let query = supabase.from("download_notifications").update({ read_at: readAt }).is("read_at", null);

  if (!options.all && options.ids?.length) {
    query = query.in("id", options.ids);
  }

  const { error } = await query;

  if (error) {
    throw new Error(error.message);
  }
}

export async function resetDownloadNotifications() {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("download_notifications").delete().not("id", "is", null);

  if (error) {
    if (isMissingDownloadNotificationsTable(error.message)) {
      return;
    }

    throw new Error(error.message);
  }
}
