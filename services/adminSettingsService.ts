import { createServiceRoleClient } from "@/lib/supabase/server";

export type AdminSettingKey = "cursor_composer_usage_percent";

export async function getAdminSetting(key: AdminSettingKey) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("admin_settings").select("value").eq("key", key).maybeSingle();

  if (error) {
    return "";
  }

  return data?.value ?? "";
}

export async function updateAdminSetting(key: AdminSettingKey, value: string) {
  const supabase = createServiceRoleClient();
  const { error } = await supabase
    .from("admin_settings")
    .upsert({ key, value: value.trim(), updated_at: new Date().toISOString() }, { onConflict: "key" });

  if (error) {
    throw new Error(error.message);
  }
}
