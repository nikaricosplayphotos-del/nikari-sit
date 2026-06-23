import type { ReactNode } from "react";
import { AdminViewAsBannerClient } from "@/components/admin/AdminViewAsBannerClient";
import { AdminPublicMaintenanceNotice } from "@/components/maintenance/AdminPublicMaintenanceNotice";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MaintenanceModeBanner } from "@/components/maintenance/MaintenanceModeBanner";
import { requireAdmin } from "@/services/authService";
import { getMaintenanceSettings } from "@/services/siteSettingsService";

export async function SiteChrome({ children }: { children: ReactNode }) {
  const [settings, admin] = await Promise.all([getMaintenanceSettings(), requireAdmin()]);
  const showFullSite = !settings.enabled || Boolean(admin);

  if (!showFullSite) {
    return <main className="min-h-dvh">{children}</main>;
  }

  return (
    <>
      <MaintenanceModeBanner />
      {settings.enabled && admin ? <AdminPublicMaintenanceNotice /> : null}
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <AdminViewAsBannerClient />
    </>
  );
}
