import { createClient } from "@/lib/supabase/server";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { DEFAULT_REFERENCE_CATEGORY_NAMES } from "@/lib/cosplay/referenceCategories";
import { isPostgresUniqueViolation } from "@/lib/supabase/postgresErrors";
import { getFirstReferenceCoverUrl } from "@/lib/cosplay/referenceCover";
import { parseComparisonSettings } from "@/lib/cosplay/comparisonSettings";
import {
  decodePreviewFromNotes,
  decodePurchasedFromNotes,
  decodeStlFileValue,
  decodeStlPreview,
  decodeStlPurchased
} from "@/lib/cosplay/constructionSchema";
import { resolveProjectObjective, resolveProjectStatus, resolveProjectType } from "@/lib/cosplay/projectIdentity";
import { aggregateConstructionRows } from "@/lib/cosplay/projectCardMetrics";
import type {
  CosplayClothingOption,
  CosplayCompetitionPlan,
  CosplayDashboardStats,
  CosplayFabric,
  CosplayFinanceEntry,
  CosplayMaterial,
  CosplayNote,
  CosplayProject,
  CosplayProjectBundle,
  CosplayProjectListItem,
  CosplayReference,
  CosplayReferenceCategory,
  CosplayStlFile,
  CosplayTask,
  CosplayVisualComparison,
  CosplayWigItem,
  CosplayMakeupImage
} from "@/lib/cosplay/types";

function mapProject(row: Record<string, unknown>): CosplayProject {
  return {
    ...(row as CosplayProject),
    project_type: resolveProjectType(row.project_type as string | null | undefined),
    project_objective: resolveProjectObjective(row.project_objective as string | null | undefined),
    status: resolveProjectStatus(row.status as string | null | undefined)
  };
}

async function ensureReferenceCategoriesForProject(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string
) {
  const { data: existing, error } = await supabase
    .from("cosplay_reference_categories")
    .select("id")
    .eq("project_id", projectId)
    .limit(1);

  if (error) {
    if (/cosplay_reference_categories|schema cache/i.test(error.message)) {
      return;
    }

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

  if (
    insertError &&
    !isPostgresUniqueViolation(insertError) &&
    !/cosplay_reference_categories|schema cache/i.test(insertError.message)
  ) {
    throw new Error(insertError.message);
  }
}

export async function listCosplayProjects(): Promise<CosplayProjectListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cosplay_projects")
    .select("*")
    .eq("cosplayer_slug", COSPLAY_OWNER_SLUG)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const projects = (data ?? []).map(mapProject);
  if (!projects.length) {
    return [];
  }

  const { data: references } = await supabase
    .from("cosplay_references")
    .select("project_id, file_url, url, sort_order, is_primary")
    .in(
      "project_id",
      projects.map((project) => project.id)
    )
    .order("sort_order");

  const referencesByProject = new Map<
    string,
    Array<{ file_url: string | null; url: string | null; sort_order: number; is_primary?: boolean }>
  >();
  for (const row of references ?? []) {
    const list = referencesByProject.get(row.project_id) ?? [];
    list.push(row);
    referencesByProject.set(row.project_id, list);
  }

  const coverByProject = new Map<string, string>();
  for (const [projectId, projectReferences] of referencesByProject) {
    const url = getFirstReferenceCoverUrl(projectReferences);
    if (url) {
      coverByProject.set(projectId, url);
    }
  }

  const projectIds = projects.map((project) => project.id);
  const [{ data: materials }, { data: stlFiles }, { data: fabrics }, { data: wigItems }, { data: makeupImages }] =
    await Promise.all([
      supabase.from("cosplay_materials").select("project_id, purchased").in("project_id", projectIds),
      supabase.from("cosplay_stl_files").select("project_id, status").in("project_id", projectIds),
      supabase
        .from("cosplay_fabrics")
        .select("project_id, purchased, quantity_purchased")
        .in("project_id", projectIds),
      supabase.from("cosplay_wig_items").select("project_id, purchased").in("project_id", projectIds),
      supabase.from("cosplay_makeup_images").select("project_id").in("project_id", projectIds)
    ]);

  const metricsByProject = aggregateConstructionRows(
    projectIds,
    materials ?? [],
    stlFiles ?? [],
    fabrics ?? [],
    wigItems ?? [],
    makeupImages ?? []
  );

  return projects.map((project) => ({
    ...project,
    cover_image_url: coverByProject.get(project.id) ?? null,
    constructionMetrics: metricsByProject.get(project.id) ?? []
  }));
}

export async function getCosplayDashboardStats(): Promise<CosplayDashboardStats> {
  const projects = await listCosplayProjects();
  const projectIds = projects.map((project) => project.id);

  const activeProjects = projects.filter((p) => p.status !== "finalizado").length;
  const completedProjects = projects.filter((p) => p.status === "finalizado").length;
  const upcomingEvents = projects.filter((p) => p.competition_date && p.status !== "finalizado").length;
  const averageProgress =
    projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0;

  if (!projectIds.length) {
    return {
      activeProjects: 0,
      completedProjects: 0,
      upcomingEvents: 0,
      totalBudget: 0,
      totalSpent: 0,
      pendingTasks: 0,
      averageProgress: 0
    };
  }

  const supabase = await createClient();
  const [{ data: finances }, { data: tasks }] = await Promise.all([
    supabase.from("cosplay_finances").select("planned_value, spent_value").in("project_id", projectIds),
    supabase
      .from("cosplay_tasks")
      .select("board_column")
      .in("project_id", projectIds)
      .neq("board_column", "concluido")
  ]);

  const totalBudget = (finances ?? []).reduce((sum, row) => sum + Number(row.planned_value ?? 0), 0);
  const totalSpent = (finances ?? []).reduce((sum, row) => sum + Number(row.spent_value ?? 0), 0);

  return {
    activeProjects,
    completedProjects,
    upcomingEvents,
    totalBudget,
    totalSpent,
    pendingTasks: tasks?.length ?? 0,
    averageProgress
  };
}

export async function getCosplayProjectBundle(projectId: string): Promise<CosplayProjectBundle | null> {
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("cosplay_projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!project) {
    return null;
  }

  await ensureReferenceCategoriesForProject(supabase, projectId);

  const [
    referenceCategories,
    references,
    clothingOptions,
    visualComparisons,
    materials,
    fabrics,
    stlFiles,
    finances,
    competition,
    tasks,
    notes,
    wigItems,
    makeupImages
  ] = await Promise.all([
    supabase.from("cosplay_reference_categories").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_references").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_clothing_options").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_visual_comparisons").select("*").eq("project_id", projectId).order("created_at"),
    supabase.from("cosplay_materials").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_fabrics").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_stl_files").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_finances").select("*").eq("project_id", projectId).order("entry_date"),
    supabase.from("cosplay_competition_plans").select("*").eq("project_id", projectId).maybeSingle(),
    supabase.from("cosplay_tasks").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_notes").select("*").eq("project_id", projectId).order("updated_at", { ascending: false }),
    supabase.from("cosplay_wig_items").select("*").eq("project_id", projectId).order("sort_order"),
    supabase.from("cosplay_makeup_images").select("*").eq("project_id", projectId).order("sort_order")
  ]);

  const safeVisualComparisons = visualComparisons.error
    ? []
    : ((visualComparisons.data ?? []) as CosplayVisualComparison[]);

  return {
    project: mapProject(project),
    referenceCategories: referenceCategories.error ? [] : ((referenceCategories.data ?? []) as CosplayReferenceCategory[]),
    references: (references.data ?? []).map((reference) => ({
      ...reference,
      is_primary: reference.is_primary ?? false
    })) as CosplayReference[],
    clothingOptions: ((clothingOptions.data ?? []) as CosplayClothingOption[]).map((item) => ({
      ...item,
      purchased: item.purchased ?? false
    })),
    visualComparisons: safeVisualComparisons.map((item) => ({
      ...item,
      settings: parseComparisonSettings(item.settings)
    })),
    materials: (materials.data ?? []) as CosplayMaterial[],
    fabrics: ((fabrics.data ?? []) as CosplayFabric[]).map((item) => ({
      ...item,
      value: item.value ?? item.price_per_meter ?? null,
      purchased:
        item.purchased ??
        decodePurchasedFromNotes(item.notes) ??
        ((item.quantity_purchased ?? 0) > 0),
      preview_image_url: item.preview_image_url ?? decodePreviewFromNotes(item.notes)
    })),
    stlFiles: ((stlFiles.data ?? []) as CosplayStlFile[]).map((item) => ({
      ...item,
      file_value: decodeStlFileValue(item.printer_used, item.file_value ?? null),
      purchased: decodeStlPurchased(item.estimated_time, item.purchased),
      preview_image_url: decodeStlPreview(item.scale_used, item.preview_image_url)
    })),
    finances: (finances.data ?? []) as CosplayFinanceEntry[],
    competition: (competition.data as CosplayCompetitionPlan | null) ?? null,
    tasks: (tasks.data ?? []) as CosplayTask[],
    notes: (notes.data ?? []) as CosplayNote[],
    wigItems: wigItems.error
      ? []
      : ((wigItems.data ?? []) as CosplayWigItem[]).map((item) => ({
          ...item,
          purchased: item.purchased ?? false
        })),
    makeupImages: makeupImages.error ? [] : ((makeupImages.data ?? []) as CosplayMakeupImage[])
  };
}

export async function getCosplayProject(projectId: string): Promise<CosplayProject | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("cosplay_projects").select("*").eq("id", projectId).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapProject(data) : null;
}
