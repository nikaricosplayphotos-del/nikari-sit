import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Whether any account is linked to a given cosplayer profile slug.
 *
 * Linking is stored on `users.linked_cosplayer_slug` (normalized to
 * `trim().toLowerCase()` when assigned). Reading other users' link state is
 * restricted by RLS, so we use the service-role client. If the service role is
 * not configured we fail closed (treat as unlinked).
 */
export async function isCosplayerProfileLinked(slug: string): Promise<boolean> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return false;
  }

  let supabase: ReturnType<typeof createServiceRoleClient>;

  try {
    supabase = createServiceRoleClient();
  } catch {
    return false;
  }

  const { data, error } = await supabase
    .from("users")
    .select("id")
    .eq("linked_cosplayer_slug", normalizedSlug)
    .limit(1)
    .maybeSingle();

  if (error) {
    return false;
  }

  return Boolean(data);
}

export type LinkedCommunityUser = {
  id: string;
  display_name: string | null;
};

/** Perfil comunitário ativo vinculado ao slug do cosplayer, ou null. */
export async function getLinkedCommunityUserByCosplayerSlug(
  slug: string
): Promise<LinkedCommunityUser | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  let supabase: ReturnType<typeof createServiceRoleClient>;

  try {
    supabase = createServiceRoleClient();
  } catch {
    return null;
  }

  const { data, error } = await supabase
    .from("users")
    .select("id, display_name")
    .eq("linked_cosplayer_slug", normalizedSlug)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    display_name: data.display_name ?? null
  };
}
