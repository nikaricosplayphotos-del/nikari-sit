import { MaintenanceModeBannerClient } from "@/components/maintenance/MaintenanceModeBannerClient";
import { requireAdmin } from "@/services/authService";
import { getMaintenanceSettings } from "@/services/siteSettingsService";

export async function MaintenanceModeBanner() {
  const [settings, admin] = await Promise.all([getMaintenanceSettings(), requireAdmin()]);

  if (!settings.enabled || !admin) {
    return null;
  }

  return <MaintenanceModeBannerClient initialEnabledAt={settings.enabledAt} />;
}
