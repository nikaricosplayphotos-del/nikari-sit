"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { UserAvatar } from "@/components/users/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import type { Profile } from "@/lib/types";

type ViewAsTarget = Pick<Profile, "id" | "display_name" | "email" | "linked_cosplayer_slug"> & {
  avatar?: { src: string; cropX: number; cropY: number; zoom: number } | null;
};

type AdminViewAsBannerProps = {
  target: ViewAsTarget;
};

export function AdminViewAsBanner({ target }: AdminViewAsBannerProps) {
  const router = useRouter();
  const { applyAuthState } = useAuth();
  const [isPending, startTransition] = useTransition();

  function endViewAs() {
    startTransition(async () => {
      const response = await fetch("/api/admin/view-as", { method: "DELETE", credentials: "same-origin" });
      const payload = (await response.json()) as {
        profile: Profile | null;
        realProfile: Profile | null;
        viewAs: null;
        error?: string;
      };

      if (!response.ok || !payload.profile) {
        return;
      }

      applyAuthState({
        profile: payload.profile,
        realProfile: payload.realProfile,
        viewAs: payload.viewAs
      });
      router.push("/admin/usuarios");
    });
  }

  const username = target.linked_cosplayer_slug ? `@${target.linked_cosplayer_slug}` : target.email;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[120] border-t border-warning/35 bg-[color-mix(in_srgb,var(--warning)_14%,var(--background))]/95 backdrop-blur-md">
      <div className="section-shell flex flex-wrap items-center justify-between gap-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            name={target.display_name ?? target.email}
            size="sm"
            image={target.avatar ?? null}
            className="shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-warning/80">
              Visualizando plataforma como
            </p>
            <p className="truncate text-sm font-semibold text-warning">
              {target.display_name ?? "Sem nome"} <span className="text-warning/70">({username})</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={endViewAs}
          className="rounded-xl border border-warning/45 bg-warning/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-warning transition hover:bg-warning/25 disabled:opacity-50"
        >
          {isPending ? "Saindo..." : "Voltar ao Admin"}
        </button>
      </div>
    </div>
  );
}
