import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { UploadArea } from "@/components/admin/UploadArea";
import { getEvents } from "@/services/eventService";

export const dynamic = "force-dynamic";

async function AdminUploadsContent() {
  const events = await getEvents();

  return <UploadArea events={events} />;
}

export default function AdminUploadsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Upload"
        description="Envie fotos para Eventos, Ensaios ou para a Vitrine da home pública."
      />
      <Suspense fallback={<AdminPageFallback variant="panel" />}>
        <AdminUploadsContent />
      </Suspense>
    </div>
  );
}
