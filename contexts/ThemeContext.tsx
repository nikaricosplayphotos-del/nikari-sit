"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_THEME_ID,
  THEME_STORAGE_KEY,
  THEMES,
  getTheme,
  isLightTheme,
  isValidThemeId,
  type ThemeDefinition,
  type ThemeId,
} from "@/lib/theme/themes";
import { NIKARI_THEME_DARK, NIKARI_THEME_LIGHT } from "@/lib/theme/constants";
import { applyThemeDom, applyThemeWithTransition, type ThemeTransitionOrigin } from "@/lib/theme/applyThemeTransition";

type ThemeContextValue = {
  /** Active theme id. */
  theme: ThemeId;
  /** Full definition for the active theme. */
  definition: ThemeDefinition;
  /** All selectable themes (registry order). */
  themes: ThemeDefinition[];
  /** Convenience flag — active theme is a light-mode theme. */
  isLight: boolean;
  /** Select any theme by id. */
  setTheme: (theme: ThemeId, origin?: ThemeTransitionOrigin) => void;
  /** Legacy: cycle between the two NIKARI orange themes. */
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): ThemeId {
  if (typeof window === "undefined") {
    return DEFAULT_THEME_ID;
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }

  return DEFAULT_THEME_ID;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME_ID);

  useEffect(() => {
    const stored = readStoredTheme();
    setThemeState(stored);
    applyThemeDom(stored);

    // Keep state in sync if the theme changes in another tab.
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && isValidThemeId(event.newValue)) {
        setThemeState(event.newValue);
        applyThemeDom(event.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistTheme = useCallback((next: ThemeId) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback(
    (next: ThemeId, origin?: ThemeTransitionOrigin) => {
      if (!isValidThemeId(next)) {
        return;
      }
      setThemeState(next);
      applyThemeWithTransition(next, origin);
      persistTheme(next);
    },
    [persistTheme]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      setThemeState((current) => {
        const next = isLightTheme(current) ? NIKARI_THEME_DARK : NIKARI_THEME_LIGHT;
        applyThemeWithTransition(next, origin);
        persistTheme(next);
        return next;
      });
    },
    [persistTheme]
  );

  const value = useMemo(
    () => ({
      theme,
      definition: getTheme(theme),
      themes: THEMES,
      isLight: isLightTheme(theme),
      setTheme,
      toggleTheme,
    }),
    [setTheme, theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}
