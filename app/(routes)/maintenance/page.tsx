import { redirect } from "next/navigation";
import { MaintenancePublicScreen } from "@/components/maintenance/MaintenancePublicScreen";
import { getMaintenanceEnabled } from "@/services/siteSettingsService";

export default async function MaintenancePage() {
  const maintenanceEnabled = await getMaintenanceEnabled();

  if (!maintenanceEnabled) {
    redirect("/");
  }

  return <MaintenancePublicScreen />;
}
