export const COSPLAY_WORKSPACE_TABS = [
  { id: "visao-geral", label: "Dashboard" },
  { id: "construcao", label: "Construção" },
  { id: "referencias", label: "Referências" },
  { id: "tarefas", label: "Tarefas" }
] as const;

export type CosplayWorkspaceTabId = (typeof COSPLAY_WORKSPACE_TABS)[number]["id"];

export function getVisibleWorkspaceTabs() {
  return COSPLAY_WORKSPACE_TABS;
}

export const COSPLAY_CONSTRUCTION_SECTIONS = [
  { id: "materiais", label: "Materiais" },
  { id: "tecidos", label: "Tecidos" },
  { id: "peruca", label: "Peruca" },
  { id: "maquiagem", label: "Maquiagem" },
  { id: "compras", label: "Cosplay" }
] as const;

export type CosplayConstructionSectionId = (typeof COSPLAY_CONSTRUCTION_SECTIONS)[number]["id"];

/** @deprecated Financeiro removido da jornada do cosplayer. */
export const COSPLAY_FINANCE_SECTIONS = [
  { id: "orcamento", label: "Orçamento" },
  { id: "compras", label: "Lista de compras" }
] as const;

export type CosplayFinanceSectionId = (typeof COSPLAY_FINANCE_SECTIONS)[number]["id"];

/** @deprecated Use COSPLAY_CONSTRUCTION_SECTIONS. */
export const COSPLAY_MATERIALS_SECTIONS = [
  { id: "materiais", label: "Materiais" },
  { id: "tecidos", label: "Tecidos" },
  { id: "stl", label: "Arquivos 3D" }
] as const;

export type CosplayMaterialsSectionId = (typeof COSPLAY_MATERIALS_SECTIONS)[number]["id"];

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

const brlCurrencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatCurrencyInput(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) {
    return "";
  }

  return brlCurrencyFormatter.format(value);
}

export function maskCurrencyBrlInput(raw: string) {
  const digits = raw.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  return brlCurrencyFormatter.format(Number(digits) / 100);
}

export function parseCurrencyBrl(value: string) {
  const digits = value.replace(/\D/g, "");

  if (!digits) {
    return undefined;
  }

  return Number(digits) / 100;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("pt-BR").format(new Date(value));
}

export const cosplayInputClass =
  "w-full min-w-0 rounded-lg border border-foreground/10 bg-black/20 px-3 py-2 text-sm text-[var(--foreground)] outline-none transition focus:border-[#ffb7d5]/40 max-sm:min-h-11 max-sm:text-base sm:text-sm";

export const cosplayRangeClass =
  "h-2 w-full cursor-pointer appearance-none rounded-full bg-foreground/10 accent-[#ffb7d5] [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#ffb7d5] [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-foreground/10 [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-foreground/10 [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#ffd6e7] [&::-webkit-slider-thumb]:bg-[#ffb7d5]";

export const cosplayButtonClass =
  "inline-flex items-center justify-center rounded-lg border border-[#ffb7d5]/30 bg-[#ffb7d5]/10 px-3 py-2 text-sm font-medium text-[#ffb7d5] transition hover:bg-[#ffb7d5]/20 max-sm:min-h-11";

export const cosplayIconButtonClass =
  "inline-flex shrink-0 items-center justify-center rounded-lg border border-[#ffb7d5]/30 bg-[#ffb7d5]/10 p-2 text-[#ffb7d5] transition hover:bg-[#ffb7d5]/20 disabled:cursor-not-allowed disabled:opacity-50";

export const cosplayActionButtonClass = `${cosplayButtonClass} w-full sm:w-auto`;

export const cosplayPanelClass = "glass-panel rounded-xl border border-foreground/10 p-3 sm:rounded-2xl sm:p-4 md:p-5";

export const cosplayWorkspaceShellClass =
  "overflow-hidden rounded-2xl border border-foreground/8 bg-[linear-gradient(160deg,rgba(255,255,255,0.04)_0%,rgba(0,0,0,0.28)_100%)] shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur-sm";

export const cosplayWorkspaceShellHeaderClass =
  "flex shrink-0 items-center justify-between gap-3 border-b border-foreground/8 px-4 py-3 sm:px-5";

export const cosplayWorkspaceShellBodyClass = "p-4 max-sm:p-3 sm:p-5";

export const cosplayWorkspaceSurfaceClass =
  "rounded-2xl border border-foreground/8 bg-black/15 p-4 sm:p-5";

export const cosplayWorkspaceItemClass =
  "rounded-xl border border-foreground/10 bg-foreground/[0.03] p-4 transition hover:border-[#ffb7d5]/22 hover:bg-[#ffb7d5]/5 max-sm:p-3";

export const cosplayWorkspaceDividerClass =
  "my-6 h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent";

export const cosplayTabNavShellClass =
  "cosplay-tab-nav-shell overflow-hidden rounded-2xl border border-foreground/8 bg-black/25 backdrop-blur-md";

export const cosplayTabNavClass =
  "flex flex-nowrap gap-1 overflow-x-auto p-1.5 max-sm:snap-x max-sm:snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export const cosplayThemeClass = "cosplay-theme";

export const cosplayScrollPinkClass = "cosplay-scroll-pink";

export const cosplayTabButtonClass =
  "shrink-0 snap-start whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition duration-200 max-sm:min-h-10 max-sm:px-4";

export const cosplayTableWrapClass = "-mx-1 overflow-x-auto sm:mx-0";

/** Moldura de prévia — tamanho vem do conteúdo (CosplayAdaptiveMediaPreview). */
export const cosplayPreviewShellClass =
  "relative inline-block max-w-full overflow-hidden rounded-xl border border-foreground/10 bg-black/20";

/** Capa do projeto no resumo — retrato fixo, preenche o frame. */
export const cosplayCoverFrameClass =
  "relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-xl border border-foreground/10 bg-black/20 sm:w-32";

/** Painel retrato 3:4 — grid de referências e comparações. */
export const cosplayReferenceImagePanelClass =
  "mx-auto w-full max-w-[320px]";

export const cosplayReferenceImageFrameClass =
  "relative aspect-[3/4] w-full overflow-hidden bg-[var(--photo-mat)]";

export const cosplayReferenceImageGridClass =
  "grid grid-cols-1 justify-items-center gap-2 sm:grid-cols-2 sm:gap-3";

/** Container full-width para capa / imagem principal. */
export const cosplayPreviewHeroShellClass =
  "relative flex w-full min-h-[7.5rem] items-center justify-center overflow-hidden rounded-xl border border-foreground/10 bg-black/20 sm:min-h-[8.5rem]";

export const cosplaySettingsButtonClass =
  "inline-flex shrink-0 items-center justify-center rounded-full border border-[#ffb7d5]/34 bg-[linear-gradient(145deg,rgba(244,114,182,0.18),rgba(192,132,252,0.14))] p-1.5 text-[#ffd6e7]/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_16px_rgba(192,132,252,0.18)] transition hover:border-[#ffb7d5]/55 hover:text-foreground hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_22px_rgba(244,114,182,0.28)]";

export const cosplayPreviewThumbClass = "h-16 w-16 shrink-0 sm:h-20 sm:w-20";

export const cosplayMediaContainClass = "h-full w-full object-contain bg-black/40";

export const cosplayListRowClass =
  "flex flex-col gap-2 rounded-lg border border-foreground/10 px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between";

export const cosplayStatValueClass = "text-base font-semibold text-[#ffb7d5] sm:text-lg";

export const cosplaySummaryProgressTrackClass = "h-2.5 overflow-hidden rounded-full bg-foreground/10";

export const cosplaySummaryProgressFillClass = "h-full rounded-full transition-[width] duration-500";
