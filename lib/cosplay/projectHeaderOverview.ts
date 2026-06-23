import { buildRecentProjectActivities } from "@/lib/cosplay/projectActivity";
import type { DashboardNextAction } from "@/lib/cosplay/projectDashboard";
import { formatRelativeTime } from "@/lib/cosplay/projectSummary";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";

export function isActionableNextStep(action: DashboardNextAction) {
  return !(
    action.title === "Continuar construção" &&
    action.subtitle === "Registre materiais ou avance nas tarefas"
  );
}

export function getHeaderLastActivity(bundle: CosplayProjectBundle) {
  const recent = buildRecentProjectActivities(bundle, 1)[0];
  if (!recent) {
    return null;
  }

  if (recent.kind === "projeto" && bundle.references.length === 0 && bundle.materials.length === 0) {
    return null;
  }

  return {
    detail: recent.detail,
    label: recent.label,
    relative: formatRelativeTime(recent.timestamp)
  };
}
