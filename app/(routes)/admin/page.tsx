import { Suspense } from "react";
import { AlbumIcon, CalendarIcon, DashboardIcon, UsersIcon } from "@/components/admin/AdminIcons";
import { AdminAnalyticsPanel } from "@/components/admin/AdminAnalyticsPanel";
import { AdminDashboardHero } from "@/components/admin/AdminDashboardHero";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPanel, AdminSectionHeader } from "@/components/admin/AdminPanel";
import { AdminQuickActionsPanel } from "@/components/admin/AdminQuickActionsPanel";
import { MetricCard } from "@/components/admin/MetricCard";
import { CursorUsagePanel } from "@/components/admin/CursorUsagePanel";
import { StorageBar } from "@/components/admin/StorageBar";
import { getCachedB2StorageUsage, getCachedCatalogCompleteCount } from "@/lib/admin/cachedMetrics";
import { getCursorComposerUsageFromSettings } from "@/lib/admin/cursorUsage";
import { getEvents } from "@/services/eventService";
import {
  countDistinctCosplayers,
  countPhotos,
  getPhotoAnalyticsSummary
} from "@/services/photoService";
import { getAdminSetting } from "@/services/adminSettingsService";
import { getSiteDailyViews, getTodaySiteViews } from "@/services/siteAnalytics";

export const dynamic = "force-dynamic";

async function AdminDashboardContent() {
  const [photoCount, catalogedCount, cosplayerCount, eventos, ensaios, storageUsage, analytics, siteDailyViews, todaySiteViews, cursorComposerPercent] =
    await Promise.all([
      countPhotos(),
      getCachedCatalogCompleteCount().catch(() => 0),
      countDistinctCosplayers(),
      getEvents("eventos"),
      getEvents("ensaios"),
      getCachedB2StorageUsage().catch(() => null),
      getPhotoAnalyticsSummary(8).catch(() => null),
      getSiteDailyViews(14).catch(() => []),
      getTodaySiteViews().catch(() => 0),
      getAdminSetting("cursor_composer_usage_percent").catch(() => "0")
    ]);
  const cursorComposerUsage = getCursorComposerUsageFromSettings(cursorComposerPercent);
  const catalogedPercent = photoCount ? Math.round((catalogedCount / photoCount) * 100) : 0;

  return (
    <>
      <AdminDashboardHero
        photoCount={photoCount}
        eventCount={eventos.length}
        ensaioCount={ensaios.length}
        catalogedPercent={catalogedPercent}
      />

      <section aria-label="Métricas do acervo" className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MetricCard label="Fotos" value={photoCount.toLocaleString("pt-BR")} helper="Total no acervo" icon={<DashboardIcon />} accent="brand" />
        <MetricCard label="Eventos" value={eventos.length.toLocaleString("pt-BR")} helper="Álbuns de eventos" icon={<AlbumIcon />} accent="sky" />
        <MetricCard label="Ensaios" value={ensaios.length.toLocaleString("pt-BR")} helper="Álbuns de ensaios" icon={<CalendarIcon />} accent="violet" />
        <MetricCard
          label="Cosplayers"
          value={cosplayerCount.toLocaleString("pt-BR")}
          helper={`${catalogedPercent}% catalogadas`}
          icon={<UsersIcon />}
          accent="emerald"
        />
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-12 xl:gap-6">
        <section className="xl:col-span-7">
          <AdminAnalyticsPanel analytics={analytics} siteDailyViews={siteDailyViews} todaySiteViews={todaySiteViews} />
        </section>

        <aside className="space-y-5 xl:col-span-5">
          <AdminQuickActionsPanel />
          <CursorUsagePanel usedPercent={cursorComposerUsage.usedPercent} />
          {storageUsage ? (
            <StorageBar
              usedBytes={storageUsage.usedBytes}
              totalBytes={storageUsage.totalBytes}
              fileCount={storageUsage.fileCount}
              photoCount={photoCount}
            />
          ) : (
            <AdminPanel>
              <AdminSectionHeader title="Backblaze B2" />
              <p className="text-sm text-white/45">Não foi possível ler o uso do bucket agora.</p>
            </AdminPanel>
          )}
        </aside>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="admin-dashboard mx-auto max-w-[1400px]">
      <Suspense fallback={<AdminPageFallback variant="dashboard" />}>
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
