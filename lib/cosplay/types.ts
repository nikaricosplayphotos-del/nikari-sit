import type {
  COSPLAY_MATERIAL_CATEGORIES,
  COSPLAY_PROJECT_STATUSES,
  CosplayReferenceType,
  COSPLAY_STL_STATUSES,
  COSPLAY_TASK_COLUMNS,
  COSPLAY_TASK_PRIORITIES
} from "./constants";
import type { CosplayProjectObjective, CosplayProjectType } from "./projectIdentity";

export type { CosplayReferenceType };

export type CosplayProjectStatus = (typeof COSPLAY_PROJECT_STATUSES)[number];
export type CosplayStlStatus = (typeof COSPLAY_STL_STATUSES)[number];
export type CosplayMaterialCategory = (typeof COSPLAY_MATERIAL_CATEGORIES)[number];
export type CosplayTaskColumn = (typeof COSPLAY_TASK_COLUMNS)[number];
export type CosplayTaskPriority = (typeof COSPLAY_TASK_PRIORITIES)[number];

export type CosplayAnnotationStroke = {
  id: string;
  tool: "freehand" | "arrow" | "circle" | "rect" | "text" | "pin";
  color: string;
  points: number[];
  text?: string;
  /** Anotação descritiva da parte marcada no desenho. */
  note?: string;
  lineWidth?: number;
  /** Imagem da comparação em que o traço foi feito. */
  imageId?: string;
  /** @deprecated Ignorado — camadas removidas. */
  layerId?: string;
  /** @deprecated Preferir imageId. Mantido para registros antigos. */
  side?: "original" | "comparison" | string;
  /** Número exibido no pin (①, ②…). */
  pinNumber?: number;
};

export type CosplayProject = {
  id: string;
  cosplayer_slug: string;
  name: string;
  character_name: string | null;
  source_media: string | null;
  target_event: string | null;
  competition_date: string | null;
  description: string | null;
  project_type: CosplayProjectType | null;
  project_objective: CosplayProjectObjective | null;
  status: CosplayProjectStatus;
  progress: number;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type CosplayReferenceCategory = {
  id: string;
  project_id: string;
  name: string;
  sort_order: number;
  created_at: string;
};

export type CosplayReference = {
  id: string;
  project_id: string;
  type: CosplayReferenceType;
  category_id: string | null;
  title: string | null;
  url: string | null;
  file_url: string | null;
  folder: string | null;
  tags: string[];
  comment: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
};

export type CosplayClothingOption = {
  id: string;
  project_id: string;
  shop_name: string;
  link: string | null;
  preview_image_url: string | null;
  price: number | null;
  shipping: number | null;
  quality_score: number | null;
  delivery_time: string | null;
  notes: string | null;
  purchased: boolean;
  sort_order: number;
  created_at: string;
};

export type CosplayComparisonImage = {
  id: string;
  url: string;
  label?: string;
};

export type CosplayImageViewportState = {
  zoom: number;
  panX: number;
  panY: number;
  fitMode: "fit" | "fill" | "original" | "free";
};

export type VisualStudyLayoutMode = "side-by-side" | "grid" | "vertical" | "single";

export type CosplayComparisonSettings = {
  /** Exibir texto e pins. */
  annotationsVisible?: boolean;
  /** Exibir traços e formas (pincel, seta, círculo, retângulo). */
  drawingsVisible?: boolean;
  viewports?: Record<string, CosplayImageViewportState>;
  /** Layout da workspace de estudo visual. */
  layoutMode?: VisualStudyLayoutMode;
  /** Sincronizar zoom/pan entre imagens. */
  syncNavigation?: boolean;
  /** IDs das referências usadas no estudo. */
  referenceIds?: string[];
  /** Modo inspeção (pan/zoom por arraste). */
  inspectionMode?: boolean;
  /** @deprecated Substituído por camadas de anotação. */
  overlayEnabled?: boolean;
  /** @deprecated */
  overlayOpacity?: number;
  /** @deprecated */
  overlayPairIds?: [string, string] | null;
};

export type CosplayVisualComparison = {
  id: string;
  project_id: string;
  name: string;
  original_image_url: string | null;
  comparison_image_url: string | null;
  images?: CosplayComparisonImage[];
  annotations: CosplayAnnotationStroke[];
  settings?: CosplayComparisonSettings | null;
  created_at: string;
  updated_at: string;
};

export type CosplayMaterial = {
  id: string;
  project_id: string;
  category: CosplayMaterialCategory;
  name: string;
  quantity: number | null;
  unit: string | null;
  value: number | null;
  purchased: boolean;
  notes: string | null;
  sort_order: number;
  created_at: string;
};

export type CosplayFabric = {
  id: string;
  project_id: string;
  fabric_name: string;
  color: string | null;
  shop: string | null;
  price_per_meter: number | null;
  value: number | null;
  quantity_needed: number | null;
  quantity_purchased: number | null;
  shop_link: string | null;
  preview_image_url: string | null;
  purchased: boolean;
  notes: string | null;
  sort_order: number;
  created_at: string;
};

export type CosplayStlFile = {
  id: string;
  project_id: string;
  name: string;
  file_url: string | null;
  original_link: string | null;
  preview_image_url: string | null;
  file_value: number | null;
  purchased: boolean;
  scale_used: string | null;
  printer_used: string | null;
  estimated_time: string | null;
  status: CosplayStlStatus;
  sort_order: number;
  created_at: string;
};

export type CosplayWigItem = {
  id: string;
  project_id: string;
  shop_name: string;
  value: number | null;
  preview_image_url: string | null;
  purchased: boolean;
  sort_order: number;
  created_at: string;
};

export type CosplayMakeupImage = {
  id: string;
  project_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
};

export type CosplayFinanceEntry = {
  id: string;
  project_id: string;
  category: string;
  planned_value: number | null;
  spent_value: number | null;
  entry_date: string | null;
  notes: string | null;
  created_at: string;
};

export type CosplayCompetitionPlan = {
  id: string;
  project_id: string;
  event_name: string | null;
  category: string | null;
  event_date: string | null;
  location: string | null;
  rules: string | null;
  judging_criteria: string | null;
  attachments: { name: string; url: string; type: "pdf" | "link" }[];
  created_at: string;
  updated_at: string;
};

export type CosplayTask = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  priority: CosplayTaskPriority;
  due_date: string | null;
  board_column: CosplayTaskColumn;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CosplayNote = {
  id: string;
  project_id: string;
  title: string;
  content: string;
  checklist: { id: string; text: string; done: boolean }[];
  created_at: string;
  updated_at: string;
};

export type CosplayProjectListItem = CosplayProject & {
  constructionMetrics: import("@/lib/cosplay/projectCardMetrics").CosplayProjectConstructionMetric[];
};

export type CosplayDashboardStats = {
  activeProjects: number;
  completedProjects: number;
  upcomingEvents: number;
  totalBudget: number;
  totalSpent: number;
  pendingTasks: number;
  averageProgress: number;
};

export type CosplayProjectBundle = {
  project: CosplayProject;
  referenceCategories: CosplayReferenceCategory[];
  references: CosplayReference[];
  clothingOptions: CosplayClothingOption[];
  visualComparisons: CosplayVisualComparison[];
  materials: CosplayMaterial[];
  fabrics: CosplayFabric[];
  stlFiles: CosplayStlFile[];
  finances: CosplayFinanceEntry[];
  competition: CosplayCompetitionPlan | null;
  tasks: CosplayTask[];
  notes: CosplayNote[];
  wigItems: CosplayWigItem[];
  makeupImages: CosplayMakeupImage[];
};
