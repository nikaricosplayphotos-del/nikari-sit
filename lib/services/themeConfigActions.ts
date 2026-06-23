import { normalizeThemePayload } from "@/lib/themes/normalizeThemePayload";
import { supabase } from "../../lib/supabase";

export async function publishThemeConfigAction(preset: any) {
  console.log("PRESET RECEBIDO:", preset);

  console.log(
    "LAYER DEBUG:",
    JSON.stringify(preset?.layers, null, 2)
  );

  const normalized = normalizeThemePayload(preset);

  console.log("NORMALIZED:", normalized);

  const payload = {
  theme: normalized.theme,
  layers: normalized.layers,
  published_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

  console.log("PAYLOAD FINAL:", payload);

  const { data, error } = await supabase
    .from("theme_published_config")
    .upsert(payload)
    .select();

  console.log("SUPABASE RESPONSE:", { data, error });

  if (error) throw error;

  return data;
}