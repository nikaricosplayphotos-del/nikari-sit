import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminUsersPanel } from "@/components/admin/AdminUsersPanel";
import { AdminSectionHeader } from "@/components/admin/AdminPanel";
import { listAdminUsers } from "@/services/userService";

export const dynamic = "force-dynamic";

async function AdminUsuariosContent() {
  const users = await listAdminUsers();

  return <AdminUsersPanel initialUsers={users} />;
}

export default function AdminUsuariosPage() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <AdminSectionHeader
        title="Usuários"
        description="Lista de contas da comunidade. Clique em Gerenciar para abrir o painel completo do usuário."
      />
      <div className="mt-6">
        <Suspense fallback={<AdminPageFallback variant="panel" />}>
          <AdminUsuariosContent />
        </Suspense>
      </div>
    </div>
  );
}
