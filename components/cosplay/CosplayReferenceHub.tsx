"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useTransition } from "react";
import type { CosplayProjectBundle, CosplayReference, CosplayVisualComparison } from "@/lib/cosplay/types";
import { COSPLAY_REFERENCES_HELP } from "@/lib/cosplay/cosplayHelpContent";
import { CosplayWorkspaceShell } from "./CosplayWorkspaceShell";
import { CosplayReferenceBoard } from "./references/CosplayReferenceBoard";

const CosplayVisualStudyWorkspace = dynamic(
  () =>
    import("./references/CosplayVisualStudyWorkspace").then((module) => ({
      default: module.CosplayVisualStudyWorkspace
    })),
  { ssr: false }
);

type CosplayReferenceHubProps = {
  projectId: string;
  references: CosplayProjectBundle["references"];
  categories: CosplayProjectBundle["referenceCategories"];
  savedStudies: CosplayProjectBundle["visualComparisons"];
};

type WorkspaceState =
  | { mode: "references"; references: CosplayReference[] }
  | { mode: "study"; study: CosplayVisualComparison };

export function CosplayReferenceHub({
  projectId,
  references,
  categories,
  savedStudies
}: CosplayReferenceHubProps) {
  const [localReferences, setLocalReferences] = useState(references);
  const [localCategories, setLocalCategories] = useState(categories);
  const [localStudies, setLocalStudies] = useState(savedStudies);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setLocalReferences(references);
  }, [references]);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  useEffect(() => {
    setLocalStudies(savedStudies);
  }, [savedStudies]);

  function openVisualStudy(refs: CosplayReference[]) {
    if (refs.length === 0) return;
    setWorkspace({ mode: "references", references: refs });
  }

  function reopenStudy(study: CosplayVisualComparison) {
    setWorkspace({ mode: "study", study });
  }

  return (
    <>
      <CosplayWorkspaceShell
        title="Referências"
        subtitle="Organize, selecione e estude visualmente"
        dataTour="reference-hub"
        helpTitle={COSPLAY_REFERENCES_HELP.title}
        helpContent={
          <>
            <p>{COSPLAY_REFERENCES_HELP.body}</p>
            <p className="mt-2 text-foreground/50">Selecione referências e abra o Estudo Visual em tela cheia para anotar e planejar.</p>
          </>
        }
        className="flex flex-col"
        bodyClassName="flex flex-col p-0"
      >
        <CosplayReferenceBoard
          projectId={projectId}
          references={localReferences}
          categories={localCategories}
          savedStudies={localStudies}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          isPending={isPending}
          startTransition={startTransition}
          onReferencesChange={setLocalReferences}
          onCategoriesChange={setLocalCategories}
          onStudiesChange={setLocalStudies}
          onOpenVisualStudy={openVisualStudy}
          onReopenStudy={reopenStudy}
        />
      </CosplayWorkspaceShell>

      {workspace ? (
        <CosplayVisualStudyWorkspace
          key={
            workspace.mode === "study"
              ? workspace.study.id
              : workspace.references
                  .map((reference) => reference.id)
                  .join("-")
          }
          projectId={projectId}
          references={workspace.mode === "references" ? workspace.references : []}
          study={workspace.mode === "study" ? workspace.study : null}
          isPending={isPending}
          startTransition={startTransition}
          onClose={() => setWorkspace(null)}
          onStudySaved={(study) => {
            setLocalStudies((current) => {
              const index = current.findIndex((item) => item.id === study.id);
              if (index === -1) {
                return [study, ...current];
              }
              const next = [...current];
              next[index] = study;
              return next;
            });
          }}
        />
      ) : null}
    </>
  );
}
