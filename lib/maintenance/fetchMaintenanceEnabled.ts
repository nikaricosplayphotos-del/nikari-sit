import { createClient } from "@supabase/supabase-js";

const SITE_SETTINGS_ID = 1;

export async function fetchMaintenanceEnabled() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return true;
  }

  const supabase = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const { data, error } = await supabase
    .from("site_settings")
    .select("maintenance_enabled")
    .eq("id", SITE_SETTINGS_ID)
    .maybeSingle();

  if (error) {
    return true;
  }

  if (!data) {
    return false;
  }

  return Boolean(data.maintenance_enabled);
}
