import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { VitrineAdminPanel } from "@/components/admin/VitrineAdminPanel";
import { VITRINE_MAX_PHOTOS } from "@/lib/photos/vitrine";
import { getVitrinePhotos } from "@/services/photoService";

export const dynamic = "force-dynamic";

async function AdminVitrineContent() {
  const photos = await getVitrinePhotos({
    includeHidden: true,
    includeUnpublished: true,
    limit: Math.max(VITRINE_MAX_PHOTOS, 100)
  });

  return <VitrineAdminPanel initialPhotos={photos} />;
}

export default function AdminVitrinePage() {
  return (
    <div>
      <AdminPageHeader
        title="Vitrine"
        description="Curadoria da home pública: escolha fotos do acervo, fixe, ordene e oculte."
      />
      <Suspense fallback={<AdminPageFallback variant="grid" />}>
        <AdminVitrineContent />
      </Suspense>
    </div>
  );
}
