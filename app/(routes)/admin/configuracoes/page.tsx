import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminSettingsTabs, type SettingsTab } from "@/components/admin/AdminSettingsTabs";
import { MaintenanceModePanel } from "@/components/admin/MaintenanceModePanel";
import { getMaintenanceSettings } from "@/services/siteSettingsService";

export const dynamic = "force-dynamic";

type AdminConfiguracoesPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

function normalizeTab(value: string | undefined): SettingsTab {
  return value === "storage" || value === "tools" ? value : "maintenance";
}

async function AdminConfiguracoesContent({ initialTab }: { initialTab: SettingsTab }) {
  const settings = await getMaintenanceSettings();

  return (
    <AdminSettingsTabs
      initialTab={initialTab}
      maintenance={
        <MaintenanceModePanel
          key={`${settings.enabled}-${settings.enabledAt ?? "off"}`}
          initialEnabled={settings.enabled}
          initialEnabledAt={settings.enabledAt}
        />
      }
    />
  );
}

export default async function AdminConfiguracoesPage({ searchParams }: AdminConfiguracoesPageProps) {
  const params = await searchParams;
  const initialTab = normalizeTab(params.tab);

  return (
    <Suspense fallback={<AdminPageFallback variant="panel" />}>
      <AdminConfiguracoesContent initialTab={initialTab} />
    </Suspense>
  );
}
