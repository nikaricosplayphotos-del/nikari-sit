import { redirect } from "next/navigation";

export default function AdminMaintenancePage() {
  redirect("/admin/configuracoes?tab=maintenance");
}
