import { SITE_OWNER_EMAIL } from "@/lib/site/owner";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { SiteOwnerPublicProfile } from "@/lib/site/owner";

export async function getSiteOwnerPublicProfile(): Promise<SiteOwnerPublicProfile | null> {
  let supabase: ReturnType<typeof createServiceRoleClient>;

  try {
    supabase = createServiceRoleClient();
  } catch {
    return null;
  }

  const { data, error } = await supabase
    .from("users")
    .select("id,display_name,is_site_owner,status")
    .eq("is_site_owner", true)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!error && data) {
    return {
      id: data.id,
      display_name: data.display_name ?? null,
      is_site_owner: Boolean(data.is_site_owner)
    };
  }

  const { data: fallback } = await supabase
    .from("users")
    .select("id,display_name,is_site_owner,status")
    .ilike("email", SITE_OWNER_EMAIL)
    .eq("status", "active")
    .maybeSingle();

  if (!fallback) {
    return null;
  }

  return {
    id: fallback.id,
    display_name: fallback.display_name ?? null,
    is_site_owner: Boolean(fallback.is_site_owner)
  };
}
