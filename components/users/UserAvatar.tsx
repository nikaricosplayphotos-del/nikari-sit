"use client";

import type { ReactNode } from "react";
import { getAvatarImageStyle, type UserAvatarImage } from "@/lib/users/avatar";

type UserAvatarProps = {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  image?: UserAvatarImage | null;
  editable?: boolean;
  onEdit?: () => void;
};

const sizeClasses = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-base",
  lg: "h-20 w-20 text-xl",
  xl: "h-28 w-28 text-3xl"
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function UserAvatar({ name, size = "md", className = "", image, editable = false, onEdit }: UserAvatarProps) {
  const sizeClass = sizeClasses[size];
  const initials = initialsFromName(name);

  const avatarContent = image ? (
    <img
      src={image.src}
      alt=""
      className="absolute inset-0 h-full w-full max-w-none object-cover"
      style={getAvatarImageStyle(image)}
      draggable={false}
    />
  ) : (
    initials
  );

  const circle = (
    <div
      className={`${sizeClass} relative flex items-center justify-center overflow-hidden rounded-full bg-accent/15 font-display font-black uppercase tracking-wider text-accent ${
        editable ? "transition group-hover:border-accent/50" : ""
      }`}
    >
      {avatarContent}
      {editable && !image ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-[9px] font-bold uppercase tracking-[0.14em] text-foreground">
          Alterar
        </span>
      ) : editable && image ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-[9px] font-bold uppercase tracking-[0.14em] text-foreground opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100 group-focus-visible:bg-black/35 group-focus-visible:opacity-100">
          Alterar
        </span>
      ) : null}
    </div>
  );

  if (editable && onEdit) {
    return (
      <button
        type="button"
        onClick={onEdit}
        className={`group relative inline-flex shrink-0 touch-manipulation rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
        aria-label="Alterar foto de perfil"
      >
        {circle}
      </button>
    );
  }

  return <div className={`relative inline-flex ${className}`}>{circle}</div>;
}

export function UserProfileCardShell({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-3xl border border-foreground/10 bg-surface-panel/88 p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}
