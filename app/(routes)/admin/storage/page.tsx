import { redirect } from "next/navigation";

export default function AdminStoragePage() {
  redirect("/admin/configuracoes?tab=storage");
}
