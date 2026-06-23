"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

type LightboxCloseOptions = {
  skipHistoryBack?: boolean;
};

type LightboxCommunityAccessProps = {
  onClose?: (options?: LightboxCloseOptions) => void;
  className?: string;
  cosplayerSlug?: string | null;
  cosplayerLabel?: string | null;
  communityUser?: { id: string; display_name: string | null } | null;
  loadingCosplayer?: boolean;
};

function normalizeSlug(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

export function LightboxCommunityAccess({
  onClose,
  className = "",
  cosplayerSlug,
  cosplayerLabel,
  communityUser = null,
  loadingCosplayer = false
}: LightboxCommunityAccessProps) {
  const pathname = usePathname();
  const { profile, isActive, isLoading } = useAuth();
  const normalizedCosplayerSlug = normalizeSlug(cosplayerSlug);
  const viewerLinkedSlug = normalizeSlug(profile?.linked_cosplayer_slug);
  const dismissForNavigation = () => onClose?.({ skipHistoryBack: true });
  const isOwnCosplayerPhoto = Boolean(
    normalizedCosplayerSlug && viewerLinkedSlug && viewerLinkedSlug === normalizedCosplayerSlug
  );

  if (isLoading) {
    return null;
  }

  if (!profile) {
    return (
      <div className={`rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4 ${className}`}>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">Comunidade</p>
        <p className="mt-2 text-sm text-foreground/55">
          Faça login para ver os favoritos de outras pessoas e criar os seus próprios favoritos.
        </p>
        <Link
          href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
          onClick={dismissForNavigation}
          className="mt-3 inline-flex rounded-full border border-accent/35 bg-accent/10 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-accent"
        >
          Entrar
        </Link>
      </div>
    );
  }

  if (!isActive) {
    return (
      <div className={`rounded-2xl border border-warning/20 bg-warning/10 p-4 ${className}`}>
        <p className="text-sm text-warning/90">Sua conta aguarda aprovação do admin para acessar perfis e favoritos.</p>
      </div>
    );
  }

  if (normalizedCosplayerSlug && !isOwnCosplayerPhoto) {
    if (loadingCosplayer) {
      return null;
    }

    if (communityUser) {
      const displayName = communityUser.display_name?.trim() || cosplayerLabel?.trim() || "Cosplayer";

      return (
        <div className={`rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4 ${className}`}>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">Comunidade</p>
          <Link
            href={`/user/${communityUser.id}`}
            onClick={dismissForNavigation}
            className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-foreground/12 bg-foreground/[0.03] px-4 py-3 text-left transition hover:border-accent/35 hover:bg-accent/8"
          >
            <span>
              <span className="block text-sm font-semibold text-foreground/85">Ver perfil de {displayName}</span>
              <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40">
                Favoritos e badge Colaborador
              </span>
            </span>
            <span className="text-sm text-accent" aria-hidden>
              →
            </span>
          </Link>
        </div>
      );
    }

    const label = cosplayerLabel?.trim() || "Este cosplayer";

    return (
      <div className={`rounded-2xl border border-foreground/12 bg-foreground/[0.02] p-4 ${className}`}>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">Comunidade</p>
        <p className="mt-2 text-sm text-foreground/55">
          {label} ainda não tem perfil vinculado.
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4 ${className}`}>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">Comunidade</p>
      <Link
        href={`/user/${profile.id}`}
        onClick={dismissForNavigation}
        className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-foreground/12 bg-foreground/[0.03] px-4 py-3 text-left transition hover:border-accent/35 hover:bg-accent/8"
      >
        <span>
          <span className="block text-sm font-semibold text-foreground/85">Ver meu perfil</span>
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40">
            Favoritos e badge Colaborador
          </span>
        </span>
        <span className="text-sm text-accent" aria-hidden>
          →
        </span>
      </Link>
    </div>
  );
}
