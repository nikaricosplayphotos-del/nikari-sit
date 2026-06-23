"use server";

import { revalidatePath } from "next/cache";
import type { EffectLabLayer, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import { PUBLISHABLE_THEME_IDS } from "@/lib/effect-lab/themeSchemas";
import { requireAdmin } from "@/services/authService";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { ThemeId } from "@/lib/themes/types";

export async function publishThemeConfigAction(
  themeId: ThemeId,
  payload: { layers: EffectLabLayer[]; theme: EffectLabThemeTokens }
) {
  const admin = await requireAdmin();

  if (!admin) {
    throw new Error("Acesso negado.");
  }

  if (!PUBLISHABLE_THEME_IDS.includes(themeId)) {
    throw new Error("Tema inválido.");
  }

  let client: ReturnType<typeof createServiceRoleClient> | Awaited<ReturnType<typeof createClient>>;

  try {
    client = createServiceRoleClient();
  } catch {
    client = await createClient();
  }

  const { error } = await client.from("theme_published_config").upsert(
    {
      theme_id: themeId,
      layers: payload.layers,
      theme: payload.theme,
      published_at: new Date().toISOString(),
      published_by: admin.id
    },
    { onConflict: "theme_id" }
  );

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/effect-lab");
  revalidatePath("/");
  revalidatePath("/ensaios");
  revalidatePath("/eventos");
  revalidatePath("/cosplayer", "layout");
  revalidatePath("/user", "layout");
}

export async function getPublishedThemeConfigAction(themeId: ThemeId) {
  const { getPublishedThemeConfig } = await import("@/lib/themes/publishedConfig");
  return getPublishedThemeConfig(themeId);
}
