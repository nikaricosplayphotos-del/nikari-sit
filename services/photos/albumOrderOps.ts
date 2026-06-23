import { buildAlbumOrderValues } from "@/lib/photos/albumOrder";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function reorderAlbumPhotos(eventId: string, orderedPhotoIds: string[]) {
  if (!orderedPhotoIds.length) {
    return;
  }

  const supabase = createServiceRoleClient();
  const updates = buildAlbumOrderValues(orderedPhotoIds);

  for (const update of updates) {
    const { error } = await supabase
      .from("photos")
      .update({ album_order: update.album_order })
      .eq("id", update.id)
      .eq("event_id", eventId);

    if (error) {
      if (/album_order/i.test(error.message) && /(does not exist|schema cache)/i.test(error.message)) {
        throw new Error(
          'Coluna album_order ausente. Rode no Supabase: alter table public.photos add column if not exists album_order integer;'
        );
      }

      throw new Error(error.message);
    }
  }
}
