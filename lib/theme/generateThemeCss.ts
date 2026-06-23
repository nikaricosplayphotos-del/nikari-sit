/**
 * NIKARI — theme CSS generator.
 *
 * Turns each non-static {@link ThemeDefinition} from the registry into a
 * `[data-theme="…"] { … }` block that reproduces the *full* legacy custom-
 * property contract consumed by `globals.css` and the components, derived
 * from the theme's compact palette. The result is injected once as a
 * `<style>` tag in the root layout (server-rendered → no flash of theme).
 *
 * Static themes (`nikari-classic`, `nikari-light`) are skipped — their CSS is
 * authored by hand in `globals.css`.
 */

import { THEMES, type ThemeDefinition } from "@/lib/theme/themes";

/* --------------------------------- color --------------------------------- */

function clampByte(n: number) {
  return Math.min(255, Math.max(0, Math.round(n)));
}

function parseHex(hex: string) {
  const h = hex.replace("#", "");
  const s = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(s, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex(r: number, g: number, b: number) {
  return "#" + [r, g, b].map((v) => clampByte(v).toString(16).padStart(2, "0")).join("");
}

/** Linear blend of two hex colors. `t=0` → a, `t=1` → b. */
function mix(a: string, b: string, t: number) {
  const A = parseHex(a);
  const B = parseHex(b);
  return toHex(A.r + (B.r - A.r) * t, A.g + (B.g - A.g) * t, A.b + (B.b - A.b) * t);
}

function relLuminance(hex: string) {
  const { r, g, b } = parseHex(hex);
  const a = [r, g, b].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

/** Pick a near-black or near-white foreground that reads on `bg`. */
function readableOn(bg: string) {
  return relLuminance(bg) > 0.4 ? "#0b0b0b" : "#ffffff";
}

/* ------------------------ shared (mode-fixed) tokens ---------------------- */

/**
 * Dark-mode tokens that are not a function of the palette (shadows, glass,
 * overlays, scrollbar track, the maintenance design system, …). Identical
 * across every generated dark theme — kept byte-for-byte from the original
 * `nikari-classic` so existing components behave unchanged.
 */
const DARK_STATIC = `
  --graphite: var(--surface);
  --shell-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  --shadow-card: 0 12px 28px rgba(0, 0, 0, 0.24);
  --glass-border: rgba(255, 255, 255, 0.075);
  --shadow-panel: 0 24px 70px rgba(0, 0, 0, 0.46);
  --overlay-scrim: rgba(5, 6, 8, 0.96);
  --overlay-soft: rgba(0, 0, 0, 0.45);
  --scrollbar-track: rgba(8, 8, 8, 0.92);
  --scrollbar-thumb-border: rgba(8, 8, 8, 0.9);
  --steel-gradient: linear-gradient(120deg, #ffffff 0%, #c9c4bb 38%, #7d838f 100%);
  --title-shadow: drop-shadow(0 2px 0 rgba(0, 0, 0, 0.5)) drop-shadow(0 10px 28px rgba(0, 0, 0, 0.38));
  --glass-blur: 0px;
  --glass-saturate: 1;
  --chrome-blur: 0px;
  --panel-glow-shadow: 0 0 44px var(--panel-glow);
  --glass-panel-fill:
    linear-gradient(145deg, color-mix(in srgb, var(--foreground) 9%, transparent), color-mix(in srgb, var(--foreground) 3%, transparent)),
    color-mix(in srgb, var(--graphite) 91%, transparent);
  --maintenance-accent: rgba(255, 255, 255, 0.9);
  --maintenance-accent-soft: rgba(255, 255, 255, 0.72);
  --maintenance-accent-muted: rgba(255, 255, 255, 0.38);
  --maintenance-fg: rgba(255, 255, 255, 0.9);
  --maintenance-fg-muted: rgba(255, 255, 255, 0.52);
  --maintenance-surface: rgba(14, 14, 14, 0.96);
  --maintenance-surface-elevated: #131316;
  --maintenance-border: rgba(255, 255, 255, 0.08);
  --maintenance-border-strong: rgba(255, 255, 255, 0.14);
  --maintenance-banner-bg: rgba(10, 10, 12, 0.9);
  --maintenance-badge-active-bg: rgba(255, 255, 255, 0.06);
  --maintenance-badge-inactive-bg: rgba(255, 255, 255, 0.03);
  --maintenance-toggle-track-off: rgba(255, 255, 255, 0.05);
  --maintenance-toggle-track-on: rgba(255, 255, 255, 0.11);
  --maintenance-surface-highlight: rgba(255, 255, 255, 0.02);
  --maintenance-icon-bg: rgba(255, 255, 255, 0.03);
  --maintenance-button-bg: rgba(255, 255, 255, 0.04);
  --maintenance-button-bg-hover: rgba(255, 255, 255, 0.07);
  --maintenance-fg-strong: rgba(255, 255, 255, 0.78);
  --maintenance-fg-subtle: rgba(255, 255, 255, 0.35);
  --maintenance-fg-faint: rgba(255, 255, 255, 0.3);
  --maintenance-divider: rgba(255, 255, 255, 0.2);
  --maintenance-card-shadow: 0 12px 36px rgba(0, 0, 0, 0.28);`;

/* ----------------------------- palette → vars ---------------------------- */

function paletteVars(theme: ThemeDefinition): string {
  const c = theme.palette;
  const accentSoft = mix(c.accent, "#ffffff", 0.24);
  const accentBright = mix(c.accent, "#ffffff", 0.42);
  const accentMid = mix(c.accent, "#ffffff", 0.08);
  const accentDeep = mix(c.accent, "#000000", 0.32);
  const accentInk = readableOn(c.accent);
  const surfaceCard = mix(c.surface, c.surfaceElevated, 0.6);
  const surfacePanel = mix(c.background, "#000000", 0.35);

  return `
  --background: ${c.background};
  --foreground: ${c.foreground};
  --body: ${c.body};
  --muted: ${c.muted};
  --surface: ${c.surface};
  --surface-elevated: ${c.surfaceElevated};
  --surface-card: ${surfaceCard};
  --surface-panel: ${surfacePanel};
  --surface-header: color-mix(in srgb, var(--background) 92%, transparent);
  --site-chrome-fill: color-mix(in srgb, var(--background) 96%, transparent);
  --primary: ${c.primary};
  --primary-hover: ${mix(c.primary, "#000000", 0.12)};
  --primary-active: ${mix(c.primary, "#000000", 0.22)};
  --secondary: ${c.secondary};
  --secondary-hover: ${mix(c.secondary, "#000000", 0.12)};
  --secondary-active: ${mix(c.secondary, "#000000", 0.22)};
  --accent: ${c.accent};
  --accent-soft: ${accentSoft};
  --accent-bright: ${accentBright};
  --accent-mid: ${accentMid};
  --accent-deep: ${accentDeep};
  --accent-ink: ${accentInk};
  --accent-glow: color-mix(in srgb, var(--accent) 34%, transparent);
  --accent-glow-strong: color-mix(in srgb, var(--accent) 54%, transparent);
  --accent-glow-soft: color-mix(in srgb, var(--accent) 14%, transparent);
  --accent-shadow: color-mix(in srgb, var(--accent) 22%, transparent);
  --accent-border: color-mix(in srgb, var(--accent) 50%, transparent);
  --accent-border-soft: color-mix(in srgb, var(--accent) 25%, transparent);
  --accent-tint-8: color-mix(in srgb, var(--accent) 8%, transparent);
  --accent-tint-10: color-mix(in srgb, var(--accent) 10%, transparent);
  --accent-tint-20: color-mix(in srgb, var(--accent) 20%, transparent);
  --grid-line: color-mix(in srgb, var(--accent) 4%, transparent);
  --grid-line-cross: color-mix(in srgb, var(--accent) 3%, transparent);
  --scrollbar-thumb: color-mix(in srgb, var(--accent) 62%, transparent);
  --panel-glow: color-mix(in srgb, var(--accent) 7%, transparent);
  --card-glow: color-mix(in srgb, var(--accent) 4%, transparent);
  --selection-bg: color-mix(in srgb, var(--accent) 42%, transparent);
  --selection-fg: ${c.foreground};
  --border: ${c.border};
  --divider: ${c.divider};
  --success: ${c.success};
  --warning: ${c.warning};
  --error: ${c.error};
  --info: ${c.info};
  --orange: var(--accent);
  --orange-soft: var(--accent-soft);
  --instagram-gradient: linear-gradient(100deg, ${accentBright} 0%, ${c.accent} 28%, ${c.secondary} 55%, ${c.accent} 82%, ${accentBright} 100%);
  --instagram-line: linear-gradient(90deg, transparent, ${c.accent} 20%, ${accentSoft} 50%, ${c.secondary} 80%, transparent);`;
}

/* ------------------------------- public api ------------------------------ */

/** CSS block for one theme. */
export function themeBlock(theme: ThemeDefinition): string {
  return `[data-theme="${theme.id}"] {${paletteVars(theme)}${DARK_STATIC}\n  color-scheme: ${theme.mode};\n}`;
}

/** Concatenated CSS for every non-static theme in the registry. */
export function generateThemesCss(): string {
  return THEMES.filter((t) => !t.static)
    .map(themeBlock)
    .join("\n\n");
}
