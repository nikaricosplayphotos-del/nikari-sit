"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { signOutUser } from "@/services/authActions";

const chipLinkClass =
  "inline-flex min-h-10 items-center justify-center rounded-full border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] sm:min-h-0 sm:py-1.5 sm:text-[11px] sm:tracking-[0.12em]";

function UserIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5.5 19.5c.9-3.1 3.2-5 6.5-5s5.6 1.9 6.5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M7.5 10.25 12 14.75l4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SignOutButton() {
  return (
    <form action={signOutUser}>
      <button
        type="submit"
        className={`${chipLinkClass} border-foreground/12 text-foreground/55 transition hover:border-foreground/25 hover:text-foreground/80`}
      >
        Sair
      </button>
    </form>
  );
}

function GuestAuthLinks({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <>
      <Link
        href="/login"
        onClick={onNavigate}
        className={`${chipLinkClass} border-foreground/12 text-foreground/70 transition hover:border-accent/35 hover:text-accent`}
      >
        Entrar
      </Link>
      <Link
        href="/signup"
        onClick={onNavigate}
        className={`${chipLinkClass} border-accent/30 bg-accent/10 text-accent transition hover:border-accent/45`}
      >
        {compact ? "Cadastrar" : "Criar conta"}
      </Link>
    </>
  );
}

function MobileGuestAuthMenu({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (rootRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative sm:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Fechar menu da conta" : "Abrir menu da conta"}
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex h-10 items-center gap-1 rounded-full border px-2.5 transition active:scale-[0.98] ${
          open
            ? "border-accent/40 bg-accent/10 text-accent"
            : "border-foreground/12 bg-foreground/[0.03] text-foreground/70"
        }`}
      >
        <UserIcon className="h-4 w-4" />
        <ChevronIcon className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-[calc(100%+0.45rem)] z-[60] flex min-w-[9.5rem] flex-col gap-1.5 rounded-2xl border border-foreground/10 bg-[var(--site-chrome-fill)] p-2 shadow-[0_14px_36px_rgba(0,0,0,0.38)] backdrop-blur-md"
        >
          <Link
            href="/login"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`${chipLinkClass} w-full border-foreground/12 text-foreground/75`}
          >
            Entrar
          </Link>
          <Link
            href="/signup"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`${chipLinkClass} w-full border-accent/30 bg-accent/10 text-accent`}
          >
            {compact ? "Cadastrar" : "Criar conta"}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export function AuthAccountChip({ compact = false }: { compact?: boolean }) {
  const { profile, isActive, isLoading, isAdmin, isViewingAsUser } = useAuth();

  if (isLoading) {
    return <span className="inline-block h-10 w-10 shrink-0 sm:h-8 sm:w-12" aria-hidden />;
  }

  if (!profile) {
    return (
      <>
        <MobileGuestAuthMenu compact={compact} />
        <div className={`hidden shrink-0 items-center gap-1.5 sm:flex sm:gap-2 ${compact ? "" : "sm:gap-2.5"}`}>
          <GuestAuthLinks compact={compact} />
        </div>
      </>
    );
  }

  if (isViewingAsUser && isActive) {
    return (
      <div className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${compact ? "" : "sm:gap-2.5"}`}>
        <Link
          href={`/user/${profile.id}`}
          className={`${chipLinkClass} border-foreground/12 text-foreground/75 transition hover:border-accent/35 hover:text-accent`}
        >
          Meu perfil
        </Link>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${compact ? "" : "sm:gap-2.5"}`}>
        <Link
          href="/admin"
          className={`${chipLinkClass} border-accent/35 bg-accent/10 text-accent`}
        >
          Admin
        </Link>
        <SignOutButton />
      </div>
    );
  }

  if (!isActive) {
    return (
      <div className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${compact ? "" : "sm:gap-2.5"}`}>
        <span
          className={`${chipLinkClass} border-warning/25 bg-warning/10 text-[10px] text-warning/85 sm:text-[10px]`}
        >
          Pendente
        </span>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${compact ? "" : "sm:gap-2.5"}`}>
      <Link
        href={`/user/${profile.id}`}
        className={`${chipLinkClass} border-foreground/12 text-foreground/75 transition hover:border-accent/35 hover:text-accent`}
      >
        Meu perfil
      </Link>
      <SignOutButton />
    </div>
  );
}
