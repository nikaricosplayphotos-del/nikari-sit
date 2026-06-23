import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import { cosplayerToSlug, isAdminOnlyCosplayerSlug } from "@/lib/photos/cosplayer";
import { UNASSIGNED_COSPLAYER_SLUG } from "@/lib/photos/groupPhoto";
import { isAssignableThemeId } from "@/lib/themes/catalog";

export type CollaboratorCosplayer = {
  slug: string;
  theme_id: string | null;
};

function normalizeCollaboratorSlug(slug: string) {
  return cosplayerToSlug(slug);
}

function isEligibleCollaboratorSlug(slug: string) {
  const normalized = normalizeCollaboratorSlug(slug);
  return Boolean(normalized) && normalized !== UNASSIGNED_COSPLAYER_SLUG && !isAdminOnlyCosplayerSlug(normalized);
}

export async function listCollaboratorCosplayerSlugs() {
  const supabase = await createPublicReadClient();
  const { data, error } = await supabase.from("collaborator_cosplayers").select("slug").order("slug");

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => row.slug as string);
}

/**
 * Lists collaborators with their assigned theme. Falls back to slug-only
 * (theme_id = null) if the theme_id column is not present yet (pre-migration).
 */
export async function listCollaboratorCosplayers(): Promise<CollaboratorCosplayer[]> {
  const supabase = await createPublicReadClient();
  const { data, error } = await supabase
    .from("collaborator_cosplayers")
    .select("slug, theme_id")
    .order("slug");

  if (error) {
    const slugs = await listCollaboratorCosplayerSlugs();
    return slugs.map((slug) => ({ slug, theme_id: null }));
  }

  return (data ?? []).map((row) => ({
    slug: row.slug as string,
    theme_id: (row.theme_id as string | null) ?? null
  }));
}

export async function isCollaboratorCosplayerSlug(slug: string) {
  if (!isEligibleCollaboratorSlug(slug)) {
    return false;
  }

  const slugs = await listCollaboratorCosplayerSlugs();
  return slugs.includes(normalizeCollaboratorSlug(slug));
}

export async function getCollaboratorThemeId(slug: string): Promise<string | null> {
  if (!isEligibleCollaboratorSlug(slug)) {
    return null;
  }

  const supabase = await createPublicReadClient();
  const { data, error } = await supabase
    .from("collaborator_cosplayers")
    .select("theme_id")
    .eq("slug", normalizeCollaboratorSlug(slug))
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return (data.theme_id as string | null) ?? null;
}

/**
 * Assigns (or clears, with `null`) a theme to a collaborator. The cosplayer must
 * already be a collaborator — themes are only assignable to collaborators.
 */
export async function setCollaboratorTheme(slug: string, themeId: string | null) {
  if (!isEligibleCollaboratorSlug(slug)) {
    throw new Error("Cosplayer inválido para Colaborador.");
  }

  if (themeId !== null && !isAssignableThemeId(themeId)) {
    throw new Error("Tema inválido.");
  }

  const normalized = normalizeCollaboratorSlug(slug);
  const supabase = createServiceRoleClient();

  const { data: existing, error: lookupError } = await supabase
    .from("collaborator_cosplayers")
    .select("slug")
    .eq("slug", normalized)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  if (!existing) {
    throw new Error("Apenas Colaboradores podem receber um tema.");
  }

  const { error } = await supabase
    .from("collaborator_cosplayers")
    .update({ theme_id: themeId })
    .eq("slug", normalized);

  if (error) {
    throw new Error(error.message);
  }
}

export async function setCollaboratorCosplayer(slug: string, enabled: boolean) {
  if (!isEligibleCollaboratorSlug(slug)) {
    throw new Error("Cosplayer inválido para Colaborador.");
  }

  const normalized = normalizeCollaboratorSlug(slug);
  const supabase = createServiceRoleClient();

  if (enabled) {
    const { error } = await supabase.from("collaborator_cosplayers").upsert({ slug: normalized }, { onConflict: "slug" });

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { error } = await supabase.from("collaborator_cosplayers").delete().eq("slug", normalized);

  if (error) {
    throw new Error(error.message);
  }
}
