import { normalizeCosplayerExternalUrl } from "@/lib/photos/cosplayerProfile";
import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { CosplayerProfile } from "@/lib/types";

const PROFILE_SELECT = "slug,display_name,external_url,updated_at";

function mapProfile(row: CosplayerProfile) {
  return {
    ...row,
    external_url: row.external_url ? normalizeCosplayerExternalUrl(row.external_url) : null
  } satisfies CosplayerProfile;
}

export async function getCosplayerProfile(slug: string) {
  if (!slug || slug === "__sem_cosplayer__") {
    return null;
  }

  const supabase = await createPublicReadClient();
  const { data, error } = await supabase.from("cosplayer_profiles").select(PROFILE_SELECT).eq("slug", slug).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapProfile(data as CosplayerProfile) : null;
}

export async function upsertCosplayerProfile(input: { slug: string; displayName: string; externalUrl?: string | null }) {
  const supabase = createServiceRoleClient();
  const external_url = input.externalUrl ? normalizeCosplayerExternalUrl(input.externalUrl) : null;

  const { data, error } = await supabase
    .from("cosplayer_profiles")
    .upsert(
      {
        slug: input.slug,
        display_name: input.displayName,
        external_url,
        updated_at: new Date().toISOString()
      },
      { onConflict: "slug" }
    )
    .select(PROFILE_SELECT)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapProfile(data as CosplayerProfile);
}
