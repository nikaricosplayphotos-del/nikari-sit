import { revalidatePath } from "next/cache";

export function revalidateMaintenanceViews() {
  revalidatePath("/", "layout");
  revalidatePath("/maintenance");
  revalidatePath("/login");
  revalidatePath("/admin/maintenance");
  revalidatePath("/admin", "layout");
}
