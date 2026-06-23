import { AdminNavLink } from "@/components/admin/AdminNavLink";
import { UploadIcon } from "@/components/admin/AdminIcons";
import { AdminPanel, AdminSectionHeader } from "@/components/admin/AdminPanel";

const actions = [
  {
    href: "/admin/uploads",
    label: "Fazer upload",
    helper: "Enviar novas fotos ao acervo",
    icon: UploadIcon,
    tone: "admin-quick-action--orange"
  }
] as const;

export function AdminQuickActionsPanel() {
  return (
    <AdminPanel glow="orange">
      <AdminSectionHeader title="Ação rápida" description="Atalho para o fluxo do dia a dia." />
      <div className="space-y-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <AdminNavLink
              key={action.href}
              href={action.href}
              className={`admin-quick-action ${action.tone}`}
            >
              <span className="admin-quick-action__icon">
                <Icon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white/85">{action.label}</span>
                <span className="mt-0.5 block text-[11px] text-white/40">{action.helper}</span>
              </span>
              <span aria-hidden className="text-white/25">
                →
              </span>
            </AdminNavLink>
          );
        })}
      </div>
    </AdminPanel>
  );
}
