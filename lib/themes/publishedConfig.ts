import { cache } from "react";
import type { EffectLabLayer, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import {
  getDefaultThemeForThemeId,
  mergeThemeTokens,
  rendererIdFromThemeId
} from "@/lib/effect-lab/themeSchemas";
import { cloneLayers } from "@/lib/effect-lab/presetUtils";
import { getPresetDefinition } from "@/lib/effect-lab/presetRegistry";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { ThemeId } from "./types";

export type PublishedThemeConfig = {
  themeId: ThemeId;
  layers: EffectLabLayer[];
  theme: EffectLabThemeTokens;
  publishedAt: string | null;
};

function defaultConfig(themeId: ThemeId): PublishedThemeConfig {
  const rendererId = rendererIdFromThemeId(themeId);
  const definition = rendererId ? getPresetDefinition(rendererId) : null;

  return {
    themeId,
    layers: definition ? cloneLayers(definition.defaultLayers) : [],
    theme: getDefaultThemeForThemeId(themeId),
    publishedAt: null
  };
}

async function readPublishedRow(themeId: ThemeId) {
  let client: ReturnType<typeof createServiceRoleClient> | Awaited<ReturnType<typeof createClient>>;

  try {
    client = createServiceRoleClient();
  } catch {
    client = await createClient();
  }

  const { data, error } = await client
    .from("theme_published_config")
    .select("theme_id, layers, theme, published_at")
    .eq("theme_id", themeId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data;
}

export const getPublishedThemeConfig = cache(async (themeId: ThemeId): Promise<PublishedThemeConfig> => {
  const fallback = defaultConfig(themeId);
  const row = await readPublishedRow(themeId);

  if (!row) {
    return fallback;
  }

  const rendererId = rendererIdFromThemeId(themeId);

  return {
    themeId,
    layers: Array.isArray(row.layers) ? (row.layers as EffectLabLayer[]) : fallback.layers,
    theme: rendererId
      ? mergeThemeTokens(rendererId, row.theme as EffectLabThemeTokens)
      : { ...(row.theme as EffectLabThemeTokens) },
    publishedAt: row.published_at ?? null
  };
});

export async function getAllPublishedThemeConfigs(): Promise<Record<ThemeId, PublishedThemeConfig>> {
  const themeIds: ThemeId[] = ["celestial-lily", "spirit-blossom", "abyssal-tide", "collaborator-legend"];
  const entries = await Promise.all(themeIds.map(async (themeId) => [themeId, await getPublishedThemeConfig(themeId)] as const));
  return Object.fromEntries(entries);
}
