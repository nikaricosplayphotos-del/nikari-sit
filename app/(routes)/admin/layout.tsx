import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getCurrentUser, requireAdmin } from "@/services/authService";
import { countPendingUsers } from "@/services/userService";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  if (admin) {
    const pendingUsersCount = await countPendingUsers();

    return <AdminShell pendingUsersCount={pendingUsersCount}>{children}</AdminShell>;
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirectTo=/admin");
  }

  redirect("/");
}
