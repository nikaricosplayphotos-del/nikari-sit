import { cosplayerDisplayLabel } from "@/lib/photos/cosplayer";
import type { CosplayerProfile as CosplayerProfileRecord } from "@/lib/types";

type CosplayerProfileProps = {
  cosplayer: string;
  profile?: Pick<CosplayerProfileRecord, "display_name" | "external_url"> | null;
};

const LABEL_CLASS =
  "text-[9px] font-black uppercase tracking-[0.22em] sm:text-[10px] sm:tracking-[0.28em]";

const TITLE_CLASS =
  "mt-2 max-w-[calc(100%-0.5rem)] break-words font-display text-[1.65rem] font-black uppercase leading-[1.02] tracking-[0.06em] sm:mt-3 sm:max-w-none sm:text-3xl sm:tracking-[0.08em] md:text-5xl";

const HELP_TEXT_CLASS = "mt-4 text-xs leading-relaxed sm:mt-5 sm:text-sm";

export function CosplayerProfile({ cosplayer, profile }: CosplayerProfileProps) {
  const fallbackLabel = cosplayerDisplayLabel(cosplayer);
  const label = profile?.display_name?.trim() || fallbackLabel;
  const hasAdminProfile = Boolean(profile?.display_name?.trim() || profile?.external_url);

  return (
    <div className="glass-panel relative rounded-[1.35rem] px-5 py-5 sm:rounded-[2rem] sm:px-7 sm:py-6 md:px-8 md:py-7">
      <div className="relative z-[1]">
        <p className={`${LABEL_CLASS} text-accent`}>Cosplayer</p>

        <h1 className={`${TITLE_CLASS} text-foreground`}>{label}</h1>

        {hasAdminProfile && label !== fallbackLabel ? (
          <p className="mt-1.5 text-xs text-foreground/40 sm:mt-2 sm:text-sm">
            Registrado nas fotos como {fallbackLabel}
          </p>
        ) : null}

        <p className={`${HELP_TEXT_CLASS} text-foreground/45`}>
          <span className="sm:hidden">Toque em uma foto para ampliar ou selecionar várias para download.</span>
          <span className="hidden sm:inline">
            Explore todas as fotos deste cosplayer. Clique em uma imagem para abrir o visualizador ou selecione várias
            para download em lote.
          </span>
        </p>
      </div>
    </div>
  );
}
