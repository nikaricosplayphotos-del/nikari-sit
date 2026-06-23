import { redirect } from "next/navigation";

export default function AdminEnsaiosPage() {
  redirect("/admin/albuns?tab=ensaios");
}
