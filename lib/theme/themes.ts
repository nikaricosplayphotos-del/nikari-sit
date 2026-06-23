/**
 * NIKARI — centralized theme registry.
 *
 * Single source of truth for every selectable theme. Each theme declares a
 * compact, strongly-typed palette; the full CSS custom-property contract
 * (`--accent-glow`, tints, surfaces, semantic `--color-*` tokens, …) is
 * derived from this palette in `generateThemeCss.ts`.
 *
 * Adding a new theme = add one object to `THEMES`. Nothing else is required.
 *
 * The two original orange identities (`nikari-classic`, `nikari-light`) are
 * marked `static: true`: their CSS lives verbatim in `globals.css`, so the
 * generator skips them. They still appear here so the theme picker can render
 * their metadata and swatches.
 */

export type ThemeMode = "dark" | "light";

/** The minimal, hand-authored palette for a theme. Everything else is derived. */
export interface ThemePalette {
  /** Page background — the canvas behind everything. */
  background: string;
  /** Default panel / card surface. */
  surface: string;
  /** Raised surface (modals, popovers, elevated cards). */
  surfaceElevated: string;
  /** Primary heading / high-emphasis text. */
  foreground: string;
  /** Body copy. */
  body: string;
  /** Muted / secondary text. */
  muted: string;
  /** Brand primary — primary buttons, links, active states. */
  primary: string;
  /** Brand secondary — supporting accents, gradients. */
  secondary: string;
  /** Accent — the single high-salience color (main CTA, focus rings). */
  accent: string;
  /** Default border (may include alpha via 8-digit hex). */
  border: string;
  /** Subtle divider (may include alpha via 8-digit hex). */
  divider: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  mode: ThemeMode;
  /** One-line brand personality for the picker. */
  personality: string;
  /** Short mood descriptor. */
  mood: string;
  /** Ideal cosplay categories. */
  categories: string[];
  /**
   * When true, the theme's CSS is authored by hand in `globals.css` and the
   * generator must not emit a block for it (avoids duplicate declarations).
   */
  static?: boolean;
  palette: ThemePalette;
}

const SEM = { success: "#34d399", warning: "#fbbf24", error: "#f87171" } as const;

export const THEMES: ThemeDefinition[] = [
  {
    id: "nikari-classic",
    name: "NIKARI Classic",
    mode: "dark",
    personality: "The signature orange identity. Industrial, energetic, iconic.",
    mood: "Bold, warm, high-contrast.",
    categories: ["Anime", "Convention", "Gaming"],
    static: true,
    palette: {
      background: "#0a0a0a",
      surface: "#111111",
      surfaceElevated: "#161616",
      foreground: "#f7f7f4",
      body: "#d8d8d2",
      muted: "#8f8f8b",
      primary: "#ff6600",
      secondary: "#c9c4bb",
      accent: "#ff6600",
      border: "#ffffff13",
      divider: "#ffffff0d",
      ...SEM,
      info: "#38bdf8",
    },
  },
  {
    id: "nikari-light",
    name: "NIKARI Light",
    mode: "light",
    personality: "Daylight editorial. The orange brand on a paper-bright field.",
    mood: "Clean, airy, gallery-white.",
    categories: ["Editorial", "Studio Portraits"],
    static: true,
    palette: {
      background: "#dfdfdb",
      surface: "#ebebe7",
      surfaceElevated: "#d8d8d3",
      foreground: "#10100f",
      body: "#2a2a28",
      muted: "#4f4f4a",
      primary: "#ff6600",
      secondary: "#5a5852",
      accent: "#ff6600",
      border: "#10100f22",
      divider: "#10100f14",
      ...SEM,
      info: "#2563eb",
    },
  },
  {
    id: "black-neon-blue",
    name: "Black + Neon Blue",
    mode: "dark",
    personality: "Pure stage blackout with a single electric beam.",
    mood: "Sleek, high-tech, weightless.",
    categories: ["Cyberpunk", "Sci-Fi", "Gaming", "Studio Portraits"],
    palette: {
      background: "#000000",
      surface: "#0a0a0c",
      surfaceElevated: "#121217",
      foreground: "#ffffff",
      body: "#b8bcc6",
      muted: "#6b6f7a",
      primary: "#2563eb",
      secondary: "#3b82f6",
      accent: "#00e5ff",
      border: "#7fdfff24",
      divider: "#7fdfff12",
      ...SEM,
      info: "#22d3ee",
    },
  },
  {
    id: "obsidian-electric-violet",
    name: "Obsidian + Electric Violet",
    mode: "dark",
    personality: "Liquid-black gallery split by a violet current. The flagship.",
    mood: "Cinematic, futuristic, couture-dark.",
    categories: ["Anime", "Cyberpunk", "Fantasy", "Luxury Portraits"],
    palette: {
      background: "#050507",
      surface: "#0c0c11",
      surfaceElevated: "#15151d",
      foreground: "#f4f2ff",
      body: "#bfbcd0",
      muted: "#75727f",
      primary: "#8b5cf6",
      secondary: "#7c3aed",
      accent: "#b026ff",
      border: "#cbb6ff26",
      divider: "#cbb6ff14",
      ...SEM,
      info: "#a78bfa",
    },
  },
  {
    id: "persona-5",
    name: "Persona 5 Inspired",
    mode: "dark",
    personality: "Rebellious graphic punk. Black, white and revolt-red.",
    mood: "Stylish, defiant, kinetic.",
    categories: ["Anime", "Gaming", "Street", "Editorial"],
    palette: {
      background: "#050505",
      surface: "#0e0c0c",
      surfaceElevated: "#161212",
      foreground: "#ffffff",
      body: "#d4c4c4",
      muted: "#837878",
      primary: "#e60012",
      secondary: "#ff1f3d",
      accent: "#ff2740",
      border: "#ff9b9b24",
      divider: "#ffffff14",
      ...SEM,
      info: "#ff6b6b",
    },
  },
];

/** Storage key for the persisted theme id. */
export const THEME_STORAGE_KEY = "nikari-theme";

/** Default theme applied on first visit / invalid stored value. */
export const DEFAULT_THEME_ID = "nikari-classic";

export type ThemeId = string;

export const THEME_IDS: string[] = THEMES.map((t) => t.id);

export const LIGHT_THEME_IDS: string[] = THEMES.filter((t) => t.mode === "light").map((t) => t.id);

const THEME_MAP: Record<string, ThemeDefinition> = Object.fromEntries(THEMES.map((t) => [t.id, t]));

export function isValidThemeId(value: string | null | undefined): value is string {
  return typeof value === "string" && value in THEME_MAP;
}

export function getTheme(id: string): ThemeDefinition {
  return THEME_MAP[id] ?? THEME_MAP[DEFAULT_THEME_ID];
}

export function isLightTheme(id: string): boolean {
  return LIGHT_THEME_IDS.includes(id);
}
