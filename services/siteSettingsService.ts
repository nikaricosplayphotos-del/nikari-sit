import { createServiceRoleClient } from "@/lib/supabase/server";
import type { MaintenanceSettings } from "@/lib/maintenance/types";

const SITE_SETTINGS_ID = 1;

export async function getMaintenanceSettings(): Promise<MaintenanceSettings> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("maintenance_enabled, maintenance_enabled_at")
    .eq("id", SITE_SETTINGS_ID)
    .maybeSingle();

  if (error || !data) {
    return { enabled: false, enabledAt: null };
  }

  return {
    enabled: Boolean(data.maintenance_enabled),
    enabledAt: (data.maintenance_enabled_at as string | null | undefined) ?? null
  };
}

export async function getMaintenanceEnabled() {
  const settings = await getMaintenanceSettings();
  return settings.enabled;
}

export async function setMaintenanceEnabled(enabled: boolean) {
  const supabase = createServiceRoleClient();
  const now = new Date().toISOString();
  const { error } = await supabase.from("site_settings").upsert(
    {
      id: SITE_SETTINGS_ID,
      maintenance_enabled: enabled,
      maintenance_enabled_at: enabled ? now : null,
      updated_at: now
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(error.message);
  }
}
