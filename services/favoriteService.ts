import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { FavoriteWithPhoto } from "@/lib/types";

export async function getUserFavorites(userId: string): Promise<FavoriteWithPhoto[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("favorites")
    .select(
      `
      id,
      user_id,
      photo_id,
      created_at,
      photos(id, url, preview_url, title, cosplayer, width, height)
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return [];
  }

  return (data ?? []) as unknown as FavoriteWithPhoto[];
}

export const getCurrentUserFavoritePhotoIds = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return new Set<string>();
  }

  const { data, error } = await supabase.from("favorites").select("photo_id").eq("user_id", user.id);

  if (error) {
    return new Set<string>();
  }

  return new Set((data ?? []).map((row) => row.photo_id));
});

export async function isPhotoFavorited(photoId: string, userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", userId)
    .eq("photo_id", photoId)
    .maybeSingle();

  return !error && Boolean(data);
}

export async function toggleFavorite(photoId: string, userId: string) {
  const supabase = await createClient();

  const { data: existing, error: readError } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", userId)
    .eq("photo_id", photoId)
    .maybeSingle();

  if (readError) {
    throw new Error("Não foi possível ler favoritos.");
  }

  if (existing) {
    const { error } = await supabase.from("favorites").delete().eq("id", existing.id);

    if (error) {
      throw new Error("Não foi possível remover favorito.");
    }

    return { favorited: false };
  }

  const { error } = await supabase.from("favorites").insert({ user_id: userId, photo_id: photoId });

  if (error) {
    throw new Error("Não foi possível favoritar.");
  }

  return { favorited: true };
}
