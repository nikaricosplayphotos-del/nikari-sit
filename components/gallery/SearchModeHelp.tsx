"use client";

const HELP_SECTIONS = [
  {
    id: "tags",
    title: "Tags",
    description: "Personagem, série, jogo ou tema da foto.",
    examples: ["Ahri", "Raiden Shogun", "Naruto"]
  },
  {
    id: "cosplayer",
    title: "Cosplayer",
    description: "Nome artístico de quem fez o cosplay.",
    examples: ["Sayuri", "Nikari"]
  }
] as const;

type SearchModeHelpButtonProps = {
  open: boolean;
  onToggle: () => void;
};

export function SearchModeHelpButton({ open, onToggle }: SearchModeHelpButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls="search-mode-help-panel"
      aria-label="Como funciona a busca por tags e cosplayer"
      onClick={onToggle}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-black transition sm:h-10 sm:w-10 ${
        open
          ? "border-accent/45 bg-accent/20 text-accent"
          : "border-foreground/10 bg-overlay-soft/35 text-foreground/45 hover:border-foreground/20 hover:bg-overlay-soft/55 hover:text-foreground/70"
      }`}
    >
      ?
    </button>
  );
}

type SearchModeHelpPanelProps = {
  onClose: () => void;
};

export function SearchModeHelpPanel({ onClose }: SearchModeHelpPanelProps) {
  return (
    <div
      id="search-mode-help-panel"
      role="region"
      aria-label="Ajuda sobre modos de busca"
      className="min-w-0 w-full rounded-2xl border border-accent/15 bg-[linear-gradient(145deg,color-mix(in_srgb,var(--accent)_8%,transparent),transparent_62%)] p-4 shadow-[var(--shadow-card)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-[10px] font-black uppercase tracking-[0.18em] text-accent">Como buscar</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar ajuda"
          className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/40 transition hover:text-foreground/70"
        >
          Fechar
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {HELP_SECTIONS.map((section) => (
          <div
            key={section.id}
            className="rounded-xl border border-foreground/10 bg-overlay-soft/35 px-3.5 py-3 sm:px-4 sm:py-3.5"
          >
            <p className="font-display text-xs font-black uppercase tracking-[0.14em] text-foreground">{section.title}</p>
            <p className="mt-1.5 text-xs leading-5 text-muted">{section.description}</p>
            <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/40">Exemplos</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {section.examples.map((example) => (
                <span
                  key={example}
                  className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent"
                >
                  {example}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
