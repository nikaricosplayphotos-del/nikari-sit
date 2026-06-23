import { Suspense } from "react";
import { AdminAlbumsTabs } from "@/components/admin/AdminAlbumsTabs";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { getEvents } from "@/services/eventService";

export const dynamic = "force-dynamic";

type AdminAlbunsPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

function normalizeTab(value: string | undefined): "eventos" | "ensaios" {
  return value === "ensaios" ? "ensaios" : "eventos";
}

async function AdminAlbunsContent({ initialTab }: { initialTab: "eventos" | "ensaios" }) {
  const [eventos, ensaios] = await Promise.all([getEvents("eventos"), getEvents("ensaios")]);

  return <AdminAlbumsTabs eventos={eventos} ensaios={ensaios} initialTab={initialTab} />;
}

export default async function AdminAlbunsPage({ searchParams }: AdminAlbunsPageProps) {
  const params = await searchParams;
  const initialTab = normalizeTab(params.tab);

  return (
    <Suspense fallback={<AdminPageFallback variant="panel" />}>
      <AdminAlbunsContent initialTab={initialTab} />
    </Suspense>
  );
}
