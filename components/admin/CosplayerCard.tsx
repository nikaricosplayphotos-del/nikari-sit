import Image from "next/image";
import type { CosplayerCardHighlight } from "@/lib/admin/cosplayerCardOrder";

type CosplayerCardProps = {
  nome: string;
  foto_url: string | null;
  contagem_fotos: number;
  tags?: string[];
  highlight?: CosplayerCardHighlight;
  isCollaborator?: boolean;
  isSayuri?: boolean;
  onOpen?: () => void;
  dragHandleProps?: Record<string, unknown>;
};

type CardVariant = "sayuri" | "collaborator" | "group" | "placeholder" | "unassigned" | "default";

function resolveVariant(
  highlight: CosplayerCardHighlight,
  isCollaborator: boolean,
  isSayuri: boolean
): CardVariant {
  if (isSayuri) {
    return "sayuri";
  }
  if (isCollaborator && highlight === "default") {
    return "collaborator";
  }
  if (highlight === "group" || highlight === "placeholder" || highlight === "unassigned") {
    return highlight;
  }
  return "default";
}

const VARIANT_SHELL: Record<CardVariant, string> = {
  sayuri: "cosp-card cosp-card--sayuri",
  collaborator: "cosp-card cosp-card--collaborator",
  group: "cosp-card cosp-card--group",
  placeholder: "cosp-card cosp-card--placeholder",
  unassigned: "cosp-card cosp-card--unassigned",
  default: "cosp-card"
};

const VARIANT_SUBTITLE: Record<CardVariant, string> = {
  sayuri: "text-rose-200",
  collaborator: "text-amber-200",
  group: "text-violet-200",
  placeholder: "text-rose-200",
  unassigned: "text-amber-200",
  default: "text-[var(--accent-bright)]"
};

function subtitleText(variant: CardVariant, canOpen: boolean): string {
  switch (variant) {
    case "sayuri":
      return "Minha Namorada";
    case "collaborator":
      return "Álbum Colaborador";
    case "group":
      return "Álbum de grupos";
    case "placeholder":
      return "Álbum --";
    case "unassigned":
      return "Sem registro";
    default:
      return canOpen ? "Abrir álbum" : "Álbum automático";
  }
}

export function CosplayerCard({
  nome,
  foto_url,
  contagem_fotos,
  highlight = "default",
  isCollaborator = false,
  isSayuri = false,
  onOpen,
  dragHandleProps
}: CosplayerCardProps) {
  const variant = resolveVariant(highlight, isCollaborator, isSayuri);

  const body = (
    <>
      <span className="cosp-card__media">
        {foto_url ? (
          <Image
            src={foto_url}
            alt={nome}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="cosp-card__img"
          />
        ) : (
          <span
            className="cosp-card__icontile"
            style={{ background: iconTileBackground(variant) }}
            aria-hidden
          >
            <PlaceholderGlyph variant={variant} />
          </span>
        )}
      </span>

      <span className="cosp-card__scrim" aria-hidden />

      {variant === "sayuri" ? (
        <span className="cosp-sparkles" aria-hidden>
          <SparkleIcon className="cosp-sparkle cosp-sparkle--1" />
          <SparkleIcon className="cosp-sparkle cosp-sparkle--2" />
          <SparkleIcon className="cosp-sparkle cosp-sparkle--3" />
          <SparkleIcon className="cosp-sparkle cosp-sparkle--4" />
        </span>
      ) : null}

      {/* photo count chip */}
      <span className="absolute left-2.5 top-2.5 z-[4] inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[10px] font-bold text-white/90 backdrop-blur-md">
        <CameraIcon className="h-3 w-3 opacity-80" />
        {contagem_fotos}
      </span>

      {/* status badge */}
      {variant === "sayuri" ? (
        <span className="absolute right-2.5 top-2.5 z-[5] inline-flex items-center gap-1 rounded-full border border-white/25 bg-gradient-to-br from-rose-500 to-fuchsia-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_2px_12px_rgba(244,114,182,0.45)]">
          <HeartIcon className="cosp-love-heart h-3 w-3" />
          Sayuri
        </span>
      ) : variant === "collaborator" ? (
        <span className="absolute right-2.5 top-2.5 z-[5] inline-flex items-center gap-1 rounded-full border border-white/20 bg-gradient-to-br from-amber-500 to-orange-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_2px_10px_rgba(217,119,6,0.4)]">
          <StarIcon className="h-3 w-3" />
          Colab
        </span>
      ) : null}

      {/* name + subtitle */}
      <span className="absolute inset-x-0 bottom-0 z-[4] flex flex-col gap-0.5 p-3">
        {variant === "sayuri" ? (
          <span className="mb-0.5 inline-flex w-fit items-center gap-1 text-rose-200">
            <CrownIcon className="h-3.5 w-3.5" />
          </span>
        ) : null}
        <span className="truncate font-display text-sm font-black leading-tight text-white" title={nome}>
          {nome}
        </span>
        <span
          className={`truncate text-[10px] font-bold uppercase leading-tight tracking-[0.12em] ${VARIANT_SUBTITLE[variant]}`}
        >
          {subtitleText(variant, Boolean(onOpen))}
        </span>
      </span>
    </>
  );

  const dragHandle = dragHandleProps ? (
    <button
      type="button"
      className="absolute right-2.5 bottom-2.5 z-[6] flex h-8 w-8 cursor-grab touch-none items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/60 backdrop-blur-md transition hover:border-accent/40 hover:text-[var(--accent-bright)] active:cursor-grabbing"
      aria-label={`Reordenar ${nome}`}
      {...dragHandleProps}
    >
      <DragGripIcon className="h-3.5 w-3.5" />
    </button>
  ) : null;

  if (onOpen) {
    return (
      <div className={`${VARIANT_SHELL[variant]} aspect-[4/5]`}>
        <button
          type="button"
          onClick={onOpen}
          className="absolute inset-0 z-[2] block h-full w-full text-left"
          aria-label={`Abrir álbum de ${nome}`}
        >
          {body}
        </button>
        {dragHandle}
      </div>
    );
  }

  return (
    <article className={`${VARIANT_SHELL[variant]} aspect-[4/5]`}>
      {body}
      {dragHandle}
    </article>
  );
}

function iconTileBackground(variant: CardVariant): string {
  switch (variant) {
    case "group":
      return "radial-gradient(circle at 50% 35%, rgba(124,58,237,0.22), rgba(16,16,21,0.95))";
    case "placeholder":
      return "radial-gradient(circle at 50% 35%, rgba(239,68,68,0.2), rgba(21,15,15,0.95))";
    case "unassigned":
      return "radial-gradient(circle at 50% 35%, rgba(245,158,11,0.2), rgba(20,17,12,0.95))";
    case "collaborator":
      return "radial-gradient(circle at 50% 35%, rgba(217,119,6,0.2), rgba(18,16,19,0.95))";
    case "sayuri":
      return "radial-gradient(circle at 50% 35%, rgba(244,114,182,0.26), rgba(22,15,20,0.95))";
    default:
      return "radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--accent) 16%, transparent), rgba(17,17,19,0.95))";
  }
}

function PlaceholderGlyph({ variant }: { variant: CardVariant }) {
  const cls = "h-9 w-9";
  switch (variant) {
    case "group":
      return <UsersIcon className={cls} />;
    case "placeholder":
      return <DashIcon className={cls} />;
    case "unassigned":
      return <EmptySetIcon className={cls} />;
    default:
      return <MaskIcon className={cls} />;
  }
}

/* ---------------------------------- SVG icons --------------------------------- */

function CameraIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2L8 5h8l1.5 2h2A1.5 1.5 0 0 1 21 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

function StarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.6l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 17.9 6.4 19.8l1.3-6.3L2.9 9.2l6.4-.7z" />
    </svg>
  );
}

function HeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 21s-7.4-4.6-10-9.3C.4 8.4 2 4.7 5.5 4.5c2-.1 3.5 1 4.5 2.4 1-1.4 2.5-2.5 4.5-2.4 3.5.2 5.1 3.9 3.5 7.2C19.4 16.4 12 21 12 21z" />
    </svg>
  );
}

function CrownIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M3 7l3.6 3 4.4-6 4.4 6L21 7l-1.6 11H4.6z" opacity="0.92" />
      <circle cx="3" cy="6.4" r="1.4" />
      <circle cx="21" cy="6.4" r="1.4" />
      <circle cx="12" cy="3.4" r="1.5" />
    </svg>
  );
}

function SparkleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 1.6c.3 3 1.4 4.1 4.4 4.4-3 .3-4.1 1.4-4.4 4.4-.3-3-1.4-4.1-4.4-4.4 3-.3 4.1-1.4 4.4-4.4z" />
    </svg>
  );
}

function UsersIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.2a3.2 3.2 0 0 1 0 6.1" />
      <path d="M17.5 13.6A5.5 5.5 0 0 1 20.5 19" />
    </svg>
  );
}

function DashIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M6 12h12" />
    </svg>
  );
}

function EmptySetIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="8" />
      <path d="M6.3 17.7 17.7 6.3" />
    </svg>
  );
}

function MaskIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6c3 0 5 1 9 1s6-1 9-1c0 6-2 11-5 11-1.6 0-2.4-1.2-4-1.2S8.6 17 7 17C4 17 3 12 3 6z" />
      <circle cx="8.5" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DragGripIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="4" r="1.2" />
      <circle cx="11" cy="4" r="1.2" />
      <circle cx="5" cy="8" r="1.2" />
      <circle cx="11" cy="8" r="1.2" />
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="11" cy="12" r="1.2" />
    </svg>
  );
}
