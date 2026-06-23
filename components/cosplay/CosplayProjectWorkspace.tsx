"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";
import { syncCosplayProjectProgressAction } from "@/services/cosplayActions";
import { CosplayProjectSettings } from "./CosplayProjectSettings";
import { ConstructionHub } from "./construction/ConstructionHub";
const CosplayKanbanPanel = dynamic(
  () => import("./CosplayKanbanPanel").then((module) => ({ default: module.CosplayKanbanPanel })),
  { ssr: false }
);
const CosplayReferenceHub = dynamic(
  () => import("./CosplayReferenceHub").then((module) => ({ default: module.CosplayReferenceHub })),
  { ssr: false }
);
import { CosplayCinematicHero } from "./hub/CosplayCinematicHero";
import { CosplayProductionDashboard } from "./hub/CosplayProductionDashboard";
import { CosplayProjectOnboardingTour } from "./CosplayProjectOnboardingTour";
import { getDashboardInsights } from "@/lib/cosplay/projectDashboard";
import { getProgressBreakdown } from "@/lib/cosplay/projectProgressModules";
import {
  getVisibleWorkspaceTabs,
  cosplayTabButtonClass,
  cosplayTabNavShellClass,
  cosplayTabNavClass,
  type CosplayConstructionSectionId,
  type CosplayWorkspaceTabId
} from "./cosplayUi";

type CosplayProjectWorkspaceProps = {
  bundle: CosplayProjectBundle;
  basePath: string;
};

export function CosplayProjectWorkspace({ bundle, basePath }: CosplayProjectWorkspaceProps) {
  const router = useRouter();
  const [tab, setTab] = useState<CosplayWorkspaceTabId>("visao-geral");
  const [constructionSection, setConstructionSection] = useState<CosplayConstructionSectionId>("materiais");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { project } = bundle;
  const visibleTabs = useMemo(() => getVisibleWorkspaceTabs(), []);
  const progressBreakdown = useMemo(() => getProgressBreakdown(bundle), [bundle]);
  const dashboardInsights = useMemo(() => getDashboardInsights(bundle), [bundle]);
  const computedProgress = progressBreakdown.total;
  const lastSyncedProgressRef = useRef<number | null>(null);

  useEffect(() => {
    if (computedProgress === project.progress) {
      lastSyncedProgressRef.current = null;
      return;
    }

    if (lastSyncedProgressRef.current === computedProgress) {
      return;
    }

    lastSyncedProgressRef.current = computedProgress;

    startTransition(async () => {
      try {
        await syncCosplayProjectProgressAction(project.id);
        router.refresh();
      } catch {
        lastSyncedProgressRef.current = null;
      }
    });
  }, [computedProgress, project.id, project.progress, router, startTransition]);

  function navigateTo(
    tabId: CosplayWorkspaceTabId,
    options?: { constructionSection?: CosplayConstructionSectionId }
  ) {
    setTab(tabId);
    if (options?.constructionSection) {
      setConstructionSection(options.constructionSection);
    }
  }

  return (
    <div className="space-y-4 max-sm:space-y-3 sm:space-y-6">
      <CosplayProjectOnboardingTour projectId={project.id} onTabChange={setTab} />

      <CosplayCinematicHero
        bundle={bundle}
        basePath={basePath}
        breakdown={progressBreakdown}
        insights={dashboardInsights}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CosplayProjectSettings
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        project={project}
        isPending={isPending}
        startTransition={startTransition}
      />

      <div className={cosplayTabNavShellClass} data-cosplay-scroll data-tour="workspace-tabs">
        <div className={cosplayTabNavClass} role="tablist" aria-label="Jornada do cosplay">
          {visibleTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              data-tour-tab={item.id}
              onClick={() => setTab(item.id)}
              className={`${cosplayTabButtonClass} ${
                tab === item.id
                  ? "bg-[#ffb7d5]/18 text-[#ffd6e7] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                  : "text-white/50 hover:bg-white/6 hover:text-white/78"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "visao-geral" ? (
        <CosplayProductionDashboard bundle={bundle} insights={dashboardInsights} onNavigate={navigateTo} />
      ) : null}

      {tab === "referencias" ? (
        <CosplayReferenceHub
          projectId={project.id}
          references={bundle.references}
          categories={bundle.referenceCategories}
          savedStudies={bundle.visualComparisons}
        />
      ) : null}

      {tab === "construcao" ? (
        <ConstructionHub
          projectId={project.id}
          bundle={bundle}
          section={constructionSection}
          onSectionChange={setConstructionSection}
          isPending={isPending}
          startTransition={startTransition}
          onSaved={() => router.refresh()}
        />
      ) : null}

      {tab === "tarefas" ? <CosplayKanbanPanel projectId={project.id} tasks={bundle.tasks} /> : null}
    </div>
  );
}
