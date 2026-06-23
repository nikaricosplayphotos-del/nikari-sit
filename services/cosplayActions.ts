"use server";

import { revalidatePath } from "next/cache";
import { canAccessCosplayManager } from "@/lib/cosplay/access";
import {
  collectCompetitionAttachmentUrls,
  collectVisualComparisonUrls,
  deleteCosplayB2Urls
} from "@/lib/cosplay/b2FileCleanup";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import {
  capitalizeWords,
  getLegacyProjectStatusFallback,
  isProjectStatusEnumError,
  resolveProjectStatus,
  type CosplayProjectObjective,
  type CosplayProjectType
} from "@/lib/cosplay/projectIdentity";
import { calculateProjectProgress } from "@/lib/cosplay/projectSummary";
import { comparisonPayloadFromImages, packComparisonStorage } from "@/lib/cosplay/visualComparison";
import { parseComparisonSettings } from "@/lib/cosplay/comparisonSettings";
import { COSPLAY_REFERENCE_LIMIT, DEFAULT_REFERENCE_CATEGORY_NAMES } from "@/lib/cosplay/referenceCategories";
import { getReferencePreviewUrl } from "@/lib/cosplay/referenceCover";
import type {
  CosplayAnnotationStroke,
  CosplayComparisonImage,
  CosplayComparisonSettings,
  CosplayMaterialCategory,
  CosplayProjectStatus,
  CosplayReference,
  CosplayReferenceCategory,
  CosplayReferenceType,
  CosplayVisualComparison,
  CosplayStlStatus,
  CosplayTaskColumn,
  CosplayTaskPriority
} from "@/lib/cosplay/types";
import { logServerError } from "@/lib/observability/serverLog";
import {
  decodePreviewFromNotes,
  decodePurchasedFromNotes,
  encodePreviewInNotes,
  encodePurchasedInNotes,
  encodeStlFileValueField,
  encodeStlPreviewField,
  encodeStlPurchasedField,
  ensureCosplayConstructionSchema,
  decodeStlFileValue,
  decodeStlPreview,
  decodeStlPurchased
} from "@/lib/cosplay/constructionSchema";
import { isPostgresUniqueViolation } from "@/lib/supabase/postgresErrors";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/services/authService";
import { getCosplayProjectBundle } from "@/services/cosplayService";

async function requireCosplayAccess() {
  const profile = await getCurrentProfile();

  if (!canAccessCosplayManager(profile)) {
    throw new Error("Acesso negado ao gerenciador de cosplay.");
  }

  return profile!;
}

function cosplayPaths(projectId?: string) {
  const base = `/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay`;
  const paths: string[] = [base];

  if (projectId) {
    paths.push(`${base}/${projectId}`);
  }

  return paths;
}

function revalidateCosplay(projectId?: string) {
  for (const path of cosplayPaths(projectId)) {
    try {
      revalidatePath(path);
    } catch {
      // Evita falha em rotas fora do typed routes do App Router.
    }
  }
}

type CosplaySupabase = Awaited<ReturnType<typeof createClient>>;

async function updateProjectChild(
  supabase: CosplaySupabase,
  table: string,
  projectId: string,
  id: string,
  payload: Record<string, unknown>
) {
  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq("id", id)
    .eq("project_id", projectId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Registro não encontrado.");
  }
}

async function deleteProjectChild(supabase: CosplaySupabase, table: string, projectId: string, id: string) {
  const { data, error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("project_id", projectId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Registro não encontrado.");
  }
}

async function assertReferenceCategoryBelongsToProject(
  supabase: CosplaySupabase,
  projectId: string,
  categoryId: string
) {
  const { data, error } = await supabase
    .from("cosplay_reference_categories")
    .select("id")
    .eq("id", categoryId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Categoria inválida.");
  }
}

function collectProjectDeleteUrls(bundle: NonNullable<Awaited<ReturnType<typeof getCosplayProjectBundle>>>) {
  return [
    bundle.project.cover_image_url,
    ...bundle.references.map((reference) => reference.file_url),
    ...bundle.stlFiles.map((file) => file.file_url),
    ...bundle.stlFiles.map((file) => file.preview_image_url),
    ...bundle.fabrics.map((fabric) => fabric.preview_image_url),
    ...bundle.wigItems.map((item) => item.preview_image_url),
    ...bundle.makeupImages.map((item) => item.image_url),
    ...bundle.clothingOptions.map((option) => option.preview_image_url),
    ...bundle.visualComparisons.flatMap((comparison) => collectVisualComparisonUrls(comparison)),
    ...collectCompetitionAttachmentUrls(bundle.competition?.attachments)
  ].filter((url): url is string => Boolean(url?.trim()));
}

function normalizeQualityScore(value?: number) {
  if (value == null || !Number.isFinite(value)) {
    return null;
  }

  if (value < 1 || value > 5) {
    throw new Error("Nota de qualidade deve ser entre 1 e 5.");
  }

  return value;
}

export async function createCosplayProjectAction(input: {
  project_type: CosplayProjectType;
  project_objective: CosplayProjectObjective;
  character_name: string;
  source_media: string;
  competition_date?: string;
}) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const characterName = capitalizeWords(input.character_name.trim());
  const sourceMedia = capitalizeWords(input.source_media.trim());

  if (!characterName) {
    throw new Error("Informe o nome do personagem.");
  }

  if (!sourceMedia) {
    throw new Error("Informe a mídia do personagem.");
  }

  const { data, error } = await supabase
    .from("cosplay_projects")
    .insert({
      cosplayer_slug: COSPLAY_OWNER_SLUG,
      name: characterName,
      character_name: characterName,
      source_media: sourceMedia,
      project_type: input.project_type,
      project_objective: input.project_objective,
      competition_date: input.competition_date || null
    })
    .select("id")
    .single();

  if (error) {
    const missingIdentityColumns = /project_type|project_objective/i.test(error.message);

    if (missingIdentityColumns) {
      const { data: fallbackData, error: fallbackError } = await supabase
        .from("cosplay_projects")
        .insert({
          cosplayer_slug: COSPLAY_OWNER_SLUG,
          name: characterName,
          character_name: characterName,
          source_media: sourceMedia,
          competition_date: input.competition_date || null
        })
        .select("id")
        .single();

      if (fallbackError) {
        throw new Error(fallbackError.message);
      }

      try {
        revalidateCosplay(fallbackData.id as string);
      } catch {
        // Revalidação não deve impedir a criação.
      }

      return fallbackData.id as string;
    }

    throw new Error(error.message);
  }

  try {
    revalidateCosplay(data.id as string);
  } catch {
    // Revalidação não deve impedir a criação.
  }

  return data.id as string;
}

export async function updateCosplayProjectAction(
  projectId: string,
  input: Partial<{
    name: string;
    character_name: string | null;
    source_media: string | null;
    target_event: string | null;
    competition_date: string | null;
    description: string | null;
    status: CosplayProjectStatus;
    progress: number;
  }>
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const { progress: _ignoredProgress, ...safeInput } = input;
  const payload = { ...safeInput, updated_at: new Date().toISOString() };
  if (payload.character_name != null) {
    payload.character_name = capitalizeWords(payload.character_name.trim()) || null;
  }
  if (payload.source_media != null) {
    payload.source_media = capitalizeWords(payload.source_media.trim()) || null;
  }

  if (payload.status != null) {
    payload.status = resolveProjectStatus(payload.status);
  }

  let updatePayload: Record<string, unknown> = { ...payload, updated_at: new Date().toISOString() };

  let { error } = await supabase
    .from("cosplay_projects")
    .update(updatePayload)
    .eq("id", projectId)
    .eq("cosplayer_slug", COSPLAY_OWNER_SLUG);

  if (error && payload.status != null && isProjectStatusEnumError(error.message)) {
    const legacyStatus = getLegacyProjectStatusFallback(payload.status);
    if (legacyStatus) {
      updatePayload = { ...updatePayload, status: legacyStatus };
      ({ error } = await supabase
        .from("cosplay_projects")
        .update(updatePayload)
        .eq("id", projectId)
        .eq("cosplayer_slug", COSPLAY_OWNER_SLUG));
    }
  }

  if (error) {
    throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function syncCosplayProjectProgressAction(projectId: string) {
  await requireCosplayAccess();
  const bundle = await getCosplayProjectBundle(projectId);

  if (!bundle) {
    throw new Error("Projeto não encontrado.");
  }

  const progress = calculateProjectProgress(bundle);
  const supabase = await createClient();

  const { error } = await supabase
    .from("cosplay_projects")
    .update({ progress, updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("cosplayer_slug", COSPLAY_OWNER_SLUG);

  if (error) {
    throw new Error(error.message);
  }

  revalidateCosplay(projectId);
  return progress;
}

export async function deleteCosplayProjectAction(projectId: string) {
  await requireCosplayAccess();
  const bundle = await getCosplayProjectBundle(projectId);
  const b2Urls = bundle ? collectProjectDeleteUrls(bundle) : [];

  const supabase = await createClient();
  const { error } = await supabase
    .from("cosplay_projects")
    .delete()
    .eq("id", projectId)
    .eq("cosplayer_slug", COSPLAY_OWNER_SLUG);

  if (error) {
    throw new Error(error.message);
  }

  if (b2Urls.length) {
    try {
      await deleteCosplayB2Urls(b2Urls);
    } catch (cleanupError) {
      logServerError("cosplay.project.delete.b2_cleanup", cleanupError, { projectId });
    }
  }

  revalidateCosplay();
}

export async function cleanupCosplayB2UrlsAction(urls: string[]) {
  await requireCosplayAccess();

  const trimmed = urls.map((url) => url.trim()).filter(Boolean);
  if (!trimmed.length) {
    return;
  }

  try {
    await deleteCosplayB2Urls(trimmed);
  } catch (error) {
    logServerError("cosplay.b2.cleanup", error, { urlCount: trimmed.length });
    throw new Error("Não foi possível remover os arquivos enviados. Tente novamente.");
  }
}

export async function ensureCosplayReferenceCategoriesAction(projectId: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: existing, error } = await supabase
    .from("cosplay_reference_categories")
    .select("id")
    .eq("project_id", projectId);

  if (error) {
    throw new Error(error.message);
  }

  if ((existing ?? []).length > 0) {
    return;
  }

  const rows = DEFAULT_REFERENCE_CATEGORY_NAMES.map((name, sort_order) => ({
    project_id: projectId,
    name,
    sort_order
  }));

  const { error: insertError } = await supabase.from("cosplay_reference_categories").insert(rows);

  if (insertError && !isPostgresUniqueViolation(insertError)) {
    throw new Error(insertError.message);
  }

  revalidateCosplay(projectId);
}

export async function createCosplayReferenceCategoryAction(projectId: string, name: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const trimmed = name.trim();

  if (!trimmed) {
    throw new Error("Informe o nome da categoria.");
  }

  const { data: duplicate } = await supabase
    .from("cosplay_reference_categories")
    .select("id")
    .eq("project_id", projectId)
    .ilike("name", trimmed)
    .limit(1)
    .maybeSingle();

  if (duplicate) {
    throw new Error("Já existe uma categoria com este nome.");
  }

  const { data: lastCategory } = await supabase
    .from("cosplay_reference_categories")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("cosplay_reference_categories")
    .insert({
      project_id: projectId,
      name: trimmed,
      sort_order: (lastCategory?.sort_order ?? -1) + 1
    })
    .select("*")
    .single();

  if (error) {
    if (isPostgresUniqueViolation(error)) {
      throw new Error("Já existe uma categoria com este nome.");
    }

    throw new Error(error.message);
  }

  revalidateCosplay(projectId);
  return data as CosplayReferenceCategory;
}

export async function deleteCosplayReferenceCategoryAction(projectId: string, categoryId: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: category, error: fetchError } = await supabase
    .from("cosplay_reference_categories")
    .select("id, name")
    .eq("id", categoryId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  if (!category) {
    throw new Error("Categoria não encontrada.");
  }

  const { error } = await supabase
    .from("cosplay_reference_categories")
    .delete()
    .eq("id", categoryId)
    .eq("project_id", projectId);

  if (error) {
    throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayReferenceAction(
  projectId: string,
  input: {
    id?: string;
    type: CosplayReferenceType;
    category_id?: string | null;
    title?: string;
    url?: string;
    file_url?: string;
    folder?: string;
    tags?: string[];
    comment?: string;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();

  if (!input.id) {
    const { count, error: countError } = await supabase
      .from("cosplay_references")
      .select("id", { count: "exact", head: true })
      .eq("project_id", projectId);

    if (countError) {
      throw new Error(countError.message);
    }

    if ((count ?? 0) >= COSPLAY_REFERENCE_LIMIT) {
      throw new Error(`Limite de ${COSPLAY_REFERENCE_LIMIT} referências por projeto atingido.`);
    }
  }

  if (input.category_id) {
    await assertReferenceCategoryBelongsToProject(supabase, projectId, input.category_id);
  }

  const payload: Record<string, unknown> = {
    type: input.type,
    category_id: input.category_id ?? null,
    title: input.title?.trim() || null,
    url: input.url?.trim() || null,
    file_url: input.file_url?.trim() || null,
    folder: input.folder?.trim() || null,
    tags: input.tags ?? [],
    comment: input.comment?.trim() || null
  };

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_references")
      .select("file_url")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    const { project_id: _ignored, ...updatePayload } = payload;
    await updateProjectChild(supabase, "cosplay_references", projectId, input.id, updatePayload);

    const nextFileUrl = typeof payload.file_url === "string" ? payload.file_url : null;
    if (existing.file_url && existing.file_url !== nextFileUrl) {
      await deleteCosplayB2Urls([existing.file_url]);
    }
  } else {
    const { data: lastReference } = await supabase
      .from("cosplay_references")
      .select("sort_order")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    payload.project_id = projectId;
    payload.sort_order = (lastReference?.sort_order ?? -1) + 1;

    const { data: inserted, error } = await supabase.from("cosplay_references").insert(payload).select("*").single();
    if (error) {
      if (input.file_url) {
        try {
          await deleteCosplayB2Urls([input.file_url]);
        } catch (cleanupError) {
          logServerError("cosplay.reference.insert.b2_rollback", cleanupError, { projectId });
        }
      }

      throw new Error(error.message);
    }

    revalidateCosplay(projectId);
    return {
      ...inserted,
      is_primary: inserted.is_primary ?? false
    } as CosplayReference;
  }

  revalidateCosplay(projectId);
}

export async function reorderCosplayReferencesAction(projectId: string, orderedIds: string[]) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const results = await Promise.all(
    orderedIds.map((id, sort_order) =>
      supabase.from("cosplay_references").update({ sort_order }).eq("id", id).eq("project_id", projectId)
    )
  );

  const failed = results.find((result) => result.error);
  if (failed?.error) {
    throw new Error(failed.error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayReferenceAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: reference } = await supabase
    .from("cosplay_references")
    .select("file_url, is_primary")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  if (!reference) {
    throw new Error("Registro não encontrado.");
  }

  const { error } = await supabase.from("cosplay_references").delete().eq("id", id).eq("project_id", projectId);
  if (error) throw new Error(error.message);

  if (reference.file_url) {
    await deleteCosplayB2Urls([reference.file_url]);
  }

  if (reference.is_primary) {
    await supabase.from("cosplay_projects").update({ cover_image_url: null }).eq("id", projectId);
  }

  revalidateCosplay(projectId);
}

export async function setCosplayPrimaryReferenceAction(projectId: string, referenceId: string | null) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { error: clearError } = await supabase
    .from("cosplay_references")
    .update({ is_primary: false })
    .eq("project_id", projectId)
    .eq("is_primary", true);

  if (clearError) {
    throw new Error(clearError.message);
  }

  if (referenceId) {
    const { data: reference, error: setError } = await supabase
      .from("cosplay_references")
      .update({ is_primary: true })
      .eq("id", referenceId)
      .eq("project_id", projectId)
      .select("file_url, url")
      .maybeSingle();

    if (setError) {
      throw new Error(setError.message);
    }

    const coverUrl = reference ? getReferencePreviewUrl(reference) : null;
    if (coverUrl) {
      await supabase.from("cosplay_projects").update({ cover_image_url: coverUrl }).eq("id", projectId);
    }
  } else {
    await supabase.from("cosplay_projects").update({ cover_image_url: null }).eq("id", projectId);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayReferencesAction(projectId: string, ids: string[]) {
  for (const id of ids) {
    await deleteCosplayReferenceAction(projectId, id);
  }
}

export async function upsertCosplayClothingOptionAction(
  projectId: string,
  input: {
    id?: string;
    shop_name: string;
    link?: string;
    preview_image_url?: string;
    price?: number;
    shipping?: number;
    quality_score?: number;
    delivery_time?: string;
    notes?: string;
    purchased?: boolean;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload: Record<string, unknown> = {
    shop_name: input.shop_name.trim(),
    link: input.link?.trim() || null,
    preview_image_url: input.preview_image_url?.trim() || null,
    price: input.price ?? null,
    shipping: input.shipping ?? null,
    quality_score: normalizeQualityScore(input.quality_score),
    delivery_time: input.delivery_time?.trim() || null,
    notes: input.notes?.trim() || null
  };

  if (input.purchased !== undefined) {
    payload.purchased = input.purchased;
  }

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_clothing_options")
      .select("preview_image_url")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    await updateProjectChild(supabase, "cosplay_clothing_options", projectId, input.id, payload);

    const nextPreviewUrl = payload.preview_image_url;
    if (existing.preview_image_url && existing.preview_image_url !== nextPreviewUrl) {
      await deleteCosplayB2Urls([existing.preview_image_url]);
    }
  } else {
    const { error } = await supabase.from("cosplay_clothing_options").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayClothingOptionAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: option } = await supabase
    .from("cosplay_clothing_options")
    .select("preview_image_url")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  if (!option) {
    throw new Error("Registro não encontrado.");
  }

  await deleteProjectChild(supabase, "cosplay_clothing_options", projectId, id);

  if (option.preview_image_url) {
    await deleteCosplayB2Urls([option.preview_image_url]);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayMaterialAction(
  projectId: string,
  input: {
    id?: string;
    category: CosplayMaterialCategory;
    name: string;
    quantity?: number;
    unit?: string;
    value?: number;
    purchased?: boolean;
    notes?: string;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload = {
    category: input.category,
    name: input.name.trim(),
    quantity: input.quantity ?? null,
    unit: input.unit?.trim() || null,
    value: input.value ?? null,
    purchased: input.purchased ?? false,
    notes: input.notes?.trim() || null
  };

  if (!payload.name) {
    throw new Error("Informe o nome do material.");
  }

  if (input.id) {
    await updateProjectChild(supabase, "cosplay_materials", projectId, input.id, payload);
  } else {
    const { error } = await supabase.from("cosplay_materials").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayMaterialAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  await deleteProjectChild(supabase, "cosplay_materials", projectId, id);
  revalidateCosplay(projectId);
}

async function writeProjectChildWithFallback(
  supabase: CosplaySupabase,
  table: string,
  projectId: string,
  id: string | undefined,
  payloads: Record<string, unknown>[]
) {
  let lastError: Error | null = null;

  for (const payload of payloads) {
    if (id) {
      try {
        await updateProjectChild(supabase, table, projectId, id, payload);
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
      }
      continue;
    }

    const { error } = await supabase.from(table).insert({ ...payload, project_id: projectId });
    if (!error) {
      return;
    }

    lastError = new Error(error.message);
  }

  throw lastError ?? new Error("Não foi possível salvar o registro.");
}

export async function upsertCosplayFabricAction(
  projectId: string,
  input: {
    id?: string;
    fabric_name: string;
    color?: string;
    shop?: string;
    value?: number;
    price_per_meter?: number;
    quantity_needed?: number;
    quantity_purchased?: number;
    shop_link?: string;
    preview_image_url?: string;
    purchased?: boolean;
    notes?: string;
  }
) {
  await requireCosplayAccess();
  await ensureCosplayConstructionSchema();
  const supabase = await createClient();
  const resolvedValue = input.value ?? input.price_per_meter ?? null;
  const purchased = input.purchased ?? false;
  const previewUrl = input.preview_image_url?.trim() || null;
  const notesWithFallback = encodePreviewInNotes(
    encodePurchasedInNotes(input.notes?.trim() || null, purchased),
    previewUrl
  );

  const modernPayload = {
    fabric_name: input.fabric_name.trim(),
    color: input.color?.trim() || null,
    shop: input.shop?.trim() || null,
    value: resolvedValue,
    price_per_meter: resolvedValue,
    quantity_needed: input.quantity_needed ?? null,
    quantity_purchased: input.quantity_purchased ?? null,
    shop_link: input.shop_link?.trim() || null,
    preview_image_url: previewUrl,
    purchased,
    notes: input.notes?.trim() || null
  };

  const legacyPayload = {
    fabric_name: modernPayload.fabric_name,
    color: modernPayload.color,
    shop: modernPayload.shop,
    price_per_meter: resolvedValue,
    quantity_needed: null,
    quantity_purchased: purchased ? 1 : 0,
    shop_link: modernPayload.shop_link,
    notes: notesWithFallback
  };

  if (!modernPayload.fabric_name) {
    throw new Error("Informe o nome do tecido.");
  }

  let previousPreview: string | null = null;

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_fabrics")
      .select("id, notes")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    previousPreview = decodePreviewFromNotes((existing as { notes?: string | null }).notes);
  }

  await writeProjectChildWithFallback(supabase, "cosplay_fabrics", projectId, input.id, [
    modernPayload,
    legacyPayload
  ]);

  const nextPreview = previewUrl ?? decodePreviewFromNotes(modernPayload.notes);
  if (previousPreview && previousPreview !== nextPreview) {
    await deleteCosplayB2Urls([previousPreview]);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayFabricAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  await deleteProjectChild(supabase, "cosplay_fabrics", projectId, id);
  revalidateCosplay(projectId);
}

export async function upsertCosplayStlAction(
  projectId: string,
  input: {
    id?: string;
    name: string;
    file_url?: string;
    original_link?: string;
    preview_image_url?: string;
    file_value?: number;
    purchased?: boolean;
    scale_used?: string;
    printer_used?: string;
    estimated_time?: string;
    status?: CosplayStlStatus;
  }
) {
  await requireCosplayAccess();
  await ensureCosplayConstructionSchema();
  const supabase = await createClient();
  const purchased = input.purchased ?? false;
  const previewUrl = input.preview_image_url?.trim() || null;

  const modernPayload = {
    name: input.name.trim(),
    file_url: input.file_url?.trim() || null,
    original_link: input.original_link?.trim() || null,
    preview_image_url: previewUrl,
    file_value: input.file_value ?? null,
    purchased,
    scale_used: input.scale_used?.trim() || null,
    printer_used: input.printer_used?.trim() || null,
    estimated_time: input.estimated_time?.trim() || null,
    status: input.status ?? "nao_iniciado"
  };

  const legacyPayload = {
    name: modernPayload.name,
    file_url: modernPayload.file_url,
    original_link: modernPayload.original_link,
    scale_used: encodeStlPreviewField(input.scale_used, previewUrl),
    printer_used: encodeStlFileValueField(input.printer_used, input.file_value ?? null),
    estimated_time: encodeStlPurchasedField(input.estimated_time, purchased),
    status: modernPayload.status
  };

  if (!modernPayload.name) {
    throw new Error("Informe o nome do arquivo STL.");
  }

  let previousFileUrl: string | null = null;
  let previousPreview: string | null = null;

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_stl_files")
      .select("file_url, scale_used")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    previousFileUrl = (existing as { file_url?: string | null }).file_url ?? null;
    previousPreview = decodeStlPreview((existing as { scale_used?: string | null }).scale_used, null);
  }

  await writeProjectChildWithFallback(supabase, "cosplay_stl_files", projectId, input.id, [
    modernPayload,
    legacyPayload
  ]);

  const urlsToDelete: string[] = [];
  if (previousFileUrl && previousFileUrl !== modernPayload.file_url) {
    urlsToDelete.push(previousFileUrl);
  }
  if (previousPreview && previousPreview !== previewUrl) {
    urlsToDelete.push(previousPreview);
  }
  if (urlsToDelete.length) {
    await deleteCosplayB2Urls(urlsToDelete);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayStlAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: file } = await supabase
    .from("cosplay_stl_files")
    .select("file_url, preview_image_url")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  const { error } = await supabase.from("cosplay_stl_files").delete().eq("id", id).eq("project_id", projectId);
  if (error) throw new Error(error.message);

  const urlsToDelete = [file?.file_url, file?.preview_image_url].filter(Boolean) as string[];
  if (urlsToDelete.length) {
    await deleteCosplayB2Urls(urlsToDelete);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayWigItemAction(
  projectId: string,
  input: {
    id?: string;
    shop_name: string;
    value?: number;
    preview_image_url?: string;
    purchased?: boolean;
  }
) {
  await requireCosplayAccess();
  await ensureCosplayConstructionSchema();
  const supabase = await createClient();
  const payload = {
    shop_name: input.shop_name.trim(),
    value: input.value ?? null,
    preview_image_url: input.preview_image_url?.trim() || null,
    purchased: input.purchased ?? false
  };

  if (!payload.shop_name) {
    throw new Error("Informe a loja.");
  }

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_wig_items")
      .select("preview_image_url")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    await updateProjectChild(supabase, "cosplay_wig_items", projectId, input.id, payload);

    if (existing.preview_image_url && existing.preview_image_url !== payload.preview_image_url) {
      await deleteCosplayB2Urls([existing.preview_image_url]);
    }
  } else {
    const { error } = await supabase.from("cosplay_wig_items").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayWigItemAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: item } = await supabase
    .from("cosplay_wig_items")
    .select("preview_image_url")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  await deleteProjectChild(supabase, "cosplay_wig_items", projectId, id);

  if (item?.preview_image_url) {
    await deleteCosplayB2Urls([item.preview_image_url]);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayMakeupImageAction(
  projectId: string,
  input: {
    id?: string;
    image_url: string;
  }
) {
  await requireCosplayAccess();
  await ensureCosplayConstructionSchema();
  const supabase = await createClient();
  const payload = {
    image_url: input.image_url.trim()
  };

  if (!payload.image_url) {
    throw new Error("Informe a imagem.");
  }

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_makeup_images")
      .select("image_url")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    await updateProjectChild(supabase, "cosplay_makeup_images", projectId, input.id, payload);

    if (existing.image_url && existing.image_url !== payload.image_url) {
      await deleteCosplayB2Urls([existing.image_url]);
    }
  } else {
    const { error } = await supabase.from("cosplay_makeup_images").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayMakeupImageAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: item } = await supabase
    .from("cosplay_makeup_images")
    .select("image_url")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  await deleteProjectChild(supabase, "cosplay_makeup_images", projectId, id);

  if (item?.image_url) {
    await deleteCosplayB2Urls([item.image_url]);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayFinanceAction(
  projectId: string,
  input: {
    id?: string;
    category: string;
    planned_value?: number;
    spent_value?: number;
    entry_date?: string;
    notes?: string;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload = {
    category: input.category.trim(),
    planned_value: input.planned_value ?? null,
    spent_value: input.spent_value ?? null,
    entry_date: input.entry_date || null,
    notes: input.notes?.trim() || null
  };

  if (!payload.category) {
    throw new Error("Informe a categoria financeira.");
  }

  if (input.id) {
    await updateProjectChild(supabase, "cosplay_finances", projectId, input.id, payload);
  } else {
    const { error } = await supabase.from("cosplay_finances").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayFinanceAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  await deleteProjectChild(supabase, "cosplay_finances", projectId, id);
  revalidateCosplay(projectId);
}

export async function upsertCosplayCompetitionAction(
  projectId: string,
  input: {
    event_name?: string;
    category?: string;
    event_date?: string;
    location?: string;
    rules?: string;
    judging_criteria?: string;
    attachments?: { name: string; url: string; type: "pdf" | "link" }[];
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: existingPlan } = await supabase
    .from("cosplay_competition_plans")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

  const nextAttachments =
    input.attachments !== undefined ? input.attachments : ((existingPlan?.attachments as typeof input.attachments) ?? []);
  const previousUrls = collectCompetitionAttachmentUrls(
    (existingPlan?.attachments as { name: string; url: string; type: "pdf" | "link" }[] | null) ?? []
  );
  const nextUrls = new Set(collectCompetitionAttachmentUrls(nextAttachments));
  const removedUrls = previousUrls.filter((url) => !nextUrls.has(url));

  const payload = {
    project_id: projectId,
    event_name:
      input.event_name !== undefined ? input.event_name?.trim() || null : existingPlan?.event_name ?? null,
    category: input.category !== undefined ? input.category?.trim() || null : existingPlan?.category ?? null,
    event_date: input.event_date !== undefined ? input.event_date || null : existingPlan?.event_date ?? null,
    location: input.location !== undefined ? input.location?.trim() || null : existingPlan?.location ?? null,
    rules: input.rules !== undefined ? input.rules?.trim() || null : existingPlan?.rules ?? null,
    judging_criteria:
      input.judging_criteria !== undefined
        ? input.judging_criteria?.trim() || null
        : existingPlan?.judging_criteria ?? null,
    attachments: nextAttachments,
    updated_at: new Date().toISOString()
  };

  const { error } = await supabase.from("cosplay_competition_plans").upsert(payload, { onConflict: "project_id" });
  if (error) throw new Error(error.message);

  if (removedUrls.length) {
    await deleteCosplayB2Urls(removedUrls);
  }

  revalidateCosplay(projectId);
}

export async function upsertCosplayTaskAction(
  projectId: string,
  input: {
    id?: string;
    title: string;
    description?: string;
    priority?: CosplayTaskPriority;
    due_date?: string;
    board_column?: CosplayTaskColumn;
    sort_order?: number;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload = {
    title: input.title.trim(),
    description: input.description?.trim() || null,
    priority: input.priority ?? "media",
    due_date: input.due_date || null,
    board_column: input.board_column ?? "a_fazer",
    sort_order: input.sort_order ?? 0,
    updated_at: new Date().toISOString()
  };

  if (!payload.title) {
    throw new Error("Informe o título da tarefa.");
  }

  if (input.id) {
    await updateProjectChild(supabase, "cosplay_tasks", projectId, input.id, payload);
  } else {
    const { error } = await supabase.from("cosplay_tasks").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function moveCosplayTaskAction(
  projectId: string,
  taskId: string,
  boardColumn: CosplayTaskColumn,
  sortOrder?: number
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload: Record<string, unknown> = {
    board_column: boardColumn,
    updated_at: new Date().toISOString()
  };

  if (typeof sortOrder === "number") {
    payload.sort_order = sortOrder;
  }

  const { error } = await supabase.from("cosplay_tasks").update(payload).eq("id", taskId).eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidateCosplay(projectId);
}

export async function reorderCosplayTasksAction(
  projectId: string,
  boardColumn: CosplayTaskColumn,
  orderedIds: string[]
) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const results = await Promise.all(
    orderedIds.map((id, sort_order) =>
      supabase
        .from("cosplay_tasks")
        .update({ sort_order, board_column: boardColumn, updated_at: new Date().toISOString() })
        .eq("id", id)
        .eq("project_id", projectId)
    )
  );

  const failed = results.find((result) => result.error);
  if (failed?.error) {
    throw new Error(failed.error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayTaskAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  await deleteProjectChild(supabase, "cosplay_tasks", projectId, id);
  revalidateCosplay(projectId);
}

export async function upsertCosplayNoteAction(
  projectId: string,
  input: {
    id?: string;
    title: string;
    content?: string;
    checklist?: { id: string; text: string; done: boolean }[];
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();
  const payload = {
    title: input.title.trim(),
    content: input.content ?? "",
    checklist: input.checklist ?? [],
    updated_at: new Date().toISOString()
  };

  if (!payload.title) {
    throw new Error("Informe o título da nota.");
  }

  if (input.id) {
    await updateProjectChild(supabase, "cosplay_notes", projectId, input.id, payload);
  } else {
    const { error } = await supabase.from("cosplay_notes").insert({ ...payload, project_id: projectId });
    if (error) throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function toggleCosplayNoteChecklistItemAction(
  projectId: string,
  noteId: string,
  itemId: string,
  done: boolean
) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: note, error: fetchError } = await supabase
    .from("cosplay_notes")
    .select("checklist")
    .eq("id", noteId)
    .eq("project_id", projectId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  if (!note) {
    throw new Error("Nota não encontrada.");
  }

  const checklist = ((note.checklist as { id: string; text: string; done: boolean }[]) ?? []).map((item) =>
    item.id === itemId ? { ...item, done } : item
  );

  const { error } = await supabase
    .from("cosplay_notes")
    .update({ checklist, updated_at: new Date().toISOString() })
    .eq("id", noteId)
    .eq("project_id", projectId);

  if (error) {
    throw new Error(error.message);
  }

  revalidateCosplay(projectId);
}

export async function deleteCosplayNoteAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();
  await deleteProjectChild(supabase, "cosplay_notes", projectId, id);
  revalidateCosplay(projectId);
}

export async function upsertCosplayVisualComparisonAction(
  projectId: string,
  input: {
    id?: string;
    name?: string;
    original_image_url?: string;
    comparison_image_url?: string;
    images?: CosplayComparisonImage[];
    annotations?: CosplayAnnotationStroke[];
    settings?: CosplayComparisonSettings;
  }
) {
  await requireCosplayAccess();
  const supabase = await createClient();

  if (input.id) {
    const { data: existing } = await supabase
      .from("cosplay_visual_comparisons")
      .select("*")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (!existing) {
      throw new Error("Registro não encontrado.");
    }

    const images =
      input.images !== undefined
        ? input.images
        : ((existing.images as CosplayComparisonImage[] | null) ?? []);
    const legacy = images.length
      ? comparisonPayloadFromImages(images)
      : {
          original_image_url: input.original_image_url?.trim() || existing.original_image_url,
          comparison_image_url: input.comparison_image_url?.trim() || existing.comparison_image_url
        };

    const payload = {
      name: input.name?.trim() || existing.name || "Comparação",
      original_image_url: legacy.original_image_url,
      comparison_image_url: legacy.comparison_image_url,
      images,
      settings: input.settings ?? existing.settings ?? {},
      annotations: packComparisonStorage(images, input.annotations ?? []),
      updated_at: new Date().toISOString()
    };

    await updateProjectChild(supabase, "cosplay_visual_comparisons", projectId, input.id, payload);

    const previousUrls = new Set(collectVisualComparisonUrls(existing));
    const nextUrls = new Set(collectVisualComparisonUrls({ ...existing, ...payload, images }));
    const removedUrls = Array.from(previousUrls).filter((url) => !nextUrls.has(url));
    if (removedUrls.length) {
      await deleteCosplayB2Urls(removedUrls);
    }

    const { data: updated, error: fetchError } = await supabase
      .from("cosplay_visual_comparisons")
      .select("*")
      .eq("id", input.id)
      .eq("project_id", projectId)
      .single();

    if (fetchError || !updated) {
      throw new Error(fetchError?.message ?? "Não foi possível carregar o estudo salvo.");
    }

    revalidateCosplay(projectId);
    return {
      ...updated,
      settings: parseComparisonSettings(updated.settings)
    } as CosplayVisualComparison;
  } else {
    const images = input.images ?? [];
    const legacy = images.length
      ? comparisonPayloadFromImages(images)
      : {
          original_image_url: input.original_image_url?.trim() || null,
          comparison_image_url: input.comparison_image_url?.trim() || null
        };

    const payload = {
      project_id: projectId,
      name: input.name?.trim() || "Comparação",
      original_image_url: legacy.original_image_url,
      comparison_image_url: legacy.comparison_image_url,
      images,
      settings: input.settings ?? {},
      annotations: packComparisonStorage(images, input.annotations ?? []),
      updated_at: new Date().toISOString()
    };

    const { data: inserted, error } = await supabase.from("cosplay_visual_comparisons").insert(payload).select("*").single();
    if (error) throw new Error(error.message);

    revalidateCosplay(projectId);
    return {
      ...inserted,
      settings: parseComparisonSettings(inserted.settings)
    } as CosplayVisualComparison;
  }
}

export async function deleteCosplayVisualComparisonAction(projectId: string, id: string) {
  await requireCosplayAccess();
  const supabase = await createClient();

  const { data: comparison } = await supabase
    .from("cosplay_visual_comparisons")
    .select("*")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();

  const { error } = await supabase.from("cosplay_visual_comparisons").delete().eq("id", id).eq("project_id", projectId);
  if (error) throw new Error(error.message);

  if (comparison) {
    await deleteCosplayB2Urls(collectVisualComparisonUrls(comparison));
  }

  revalidateCosplay(projectId);
}
