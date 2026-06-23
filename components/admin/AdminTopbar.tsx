import { AdminNotifications } from "@/components/admin/AdminNotifications";
import { signOutAdmin } from "@/services/authActions";

export function AdminTopbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground/10 bg-background lg:ml-64">
      <div className="flex h-16 items-center justify-end gap-2 px-3 sm:gap-3 sm:px-4 lg:px-8">
        <span className="mr-auto font-display text-xs font-black uppercase tracking-[0.16em] text-foreground lg:hidden">Admin</span>
        <AdminNotifications />
        <form action={signOutAdmin}>
          <button
            type="submit"
            className="rounded-xl border border-foreground/10 bg-surface px-3 py-2 text-[10px] font-black uppercase tracking-[0.12em] text-foreground/50 transition hover:border-accent/45 hover:text-accent sm:px-4 sm:text-xs"
          >
            Sair
          </button>
        </form>
      </div>
    </header>
  );
}
