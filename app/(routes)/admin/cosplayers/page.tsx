import { Suspense } from "react";
import { AdminCosplayersExperience } from "@/components/admin/AdminCosplayersExperience";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { countPhotosWithoutCosplayer, getCosplayerGroups, getTagStats } from "@/services/photoService";
import { listCollaboratorCosplayers } from "@/services/collaboratorCosplayerService";
import { discoverCustomCollaboratorFolderIds } from "@/services/collaboratorCustomFolderService";

export const dynamic = "force-dynamic";

async function AdminCosplayersContent() {
  const [cosplayers, tags, withoutCosplayerCount, collaborators] = await Promise.all([
    getCosplayerGroups({ includeUnpublished: true }),
    getTagStats({ includeUnpublished: true }),
    countPhotosWithoutCosplayer(),
    listCollaboratorCosplayers().catch(() => [])
  ]);

  const collaboratorSlugs = collaborators.map((entry) => entry.slug);
  const collaboratorThemeBySlug: Record<string, string | null> = {};
  for (const entry of collaborators) {
    collaboratorThemeBySlug[entry.slug] = entry.theme_id;
  }

  return (
    <AdminCosplayersExperience
      cosplayers={cosplayers}
      withoutCosplayerCount={withoutCosplayerCount}
      tags={tags}
      collaboratorSlugs={collaboratorSlugs}
      collaboratorThemeBySlug={collaboratorThemeBySlug}
      customFolderIds={discoverCustomCollaboratorFolderIds()}
    />
  );
}

export default function AdminCosplayersPage() {
  return (
    <div>
      <AdminPageHeader
        title="Cosplayers"
        description="Álbuns gerados automaticamente pelo campo Cosplayer e visão geral das tags cadastradas."
      />

      <Suspense fallback={<AdminPageFallback variant="grid" />}>
        <AdminCosplayersContent />
      </Suspense>
    </div>
  );
}
