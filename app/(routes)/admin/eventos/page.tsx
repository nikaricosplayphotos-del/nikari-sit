import { redirect } from "next/navigation";

export default function AdminEventosPage() {
  redirect("/admin/albuns?tab=eventos");
}
