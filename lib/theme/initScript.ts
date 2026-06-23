import {
  DEFAULT_THEME_ID,
  LIGHT_THEME_IDS,
  THEME_IDS,
  THEME_STORAGE_KEY,
} from "@/lib/theme/themes";

/**
 * Blocking inline script that applies the persisted theme before first paint,
 * preventing a flash of the wrong theme. Validates the stored id against the
 * registry and falls back to the default; sets `color-scheme` from the
 * theme's mode so native form controls / scrollbars match.
 */
export const themeInitScript = `(function(){try{var V=${JSON.stringify(
  THEME_IDS,
)};var L=${JSON.stringify(
  LIGHT_THEME_IDS,
)};var s=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var t=V.indexOf(s)>=0?s:${JSON.stringify(
  DEFAULT_THEME_ID,
)};var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=L.indexOf(t)>=0?"light":"dark";}catch(e){var d=document.documentElement;d.setAttribute("data-theme",${JSON.stringify(
  DEFAULT_THEME_ID,
)});d.style.colorScheme="dark";}})();`;
