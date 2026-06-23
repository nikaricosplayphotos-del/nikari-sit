import type { ReactNode } from "react";
import { AdminNavigationProvider } from "@/components/admin/AdminNavigationProvider";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminDragReorderProvider } from "@/hooks/AdminDragReorderContext";
import { PendingUploadsProvider } from "@/hooks/PendingUploadsContext";
import { UploadQueueProvider } from "@/hooks/UploadQueueContext";

export function AdminShell({
  children,
  pendingUsersCount = 0
}: {
  children: ReactNode;
  pendingUsersCount?: number;
}) {
  return (
    <PendingUploadsProvider>
      <UploadQueueProvider>
        <AdminDragReorderProvider>
          <AdminNavigationProvider>
            <div className="min-h-screen bg-background text-foreground">
              <AdminSidebar pendingUsersCount={pendingUsersCount} />
              <AdminTopbar />
              <main className="nikari-scroll admin-scroll-orange px-3 pb-24 pt-5 sm:px-4 lg:ml-64 lg:px-8 lg:pb-8">{children}</main>
            </div>
          </AdminNavigationProvider>
        </AdminDragReorderProvider>
      </UploadQueueProvider>
    </PendingUploadsProvider>
  );
}
