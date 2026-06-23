import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminUserDetailPanel } from "@/components/admin/AdminUserDetailPanel";
import { getAdminUserDetail } from "@/services/userService";

export const dynamic = "force-dynamic";

type AdminUserDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function AdminUserDetailContent({ userId }: { userId: string }) {
  const user = await getAdminUserDetail(userId);

  if (!user) {
    notFound();
  }

  return <AdminUserDetailPanel initialUser={user} />;
}

export default async function AdminUserDetailPage({ params }: AdminUserDetailPageProps) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-[1200px]">
      <Suspense fallback={<AdminPageFallback variant="panel" />}>
        <AdminUserDetailContent userId={id} />
      </Suspense>
    </div>
  );
}
