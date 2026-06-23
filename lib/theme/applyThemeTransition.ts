import { isLightTheme, type ThemeId } from "@/lib/theme/themes";

export type ThemeTransitionOrigin = {
  x: number;
  y: number;
};

const THEME_SWITCH_CLASS = "theme-switching";

export function applyThemeDom(theme: ThemeId) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = isLightTheme(theme) ? "light" : "dark";
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function runCssFallbackTransition(update: () => void) {
  const root = document.documentElement;
  root.classList.add(THEME_SWITCH_CLASS);

  update();

  window.setTimeout(() => {
    root.classList.remove(THEME_SWITCH_CLASS);
  }, 480);
}

function runViewTransition(theme: ThemeId, origin?: ThemeTransitionOrigin) {
  const update = () => applyThemeDom(theme);
  const transition = document.startViewTransition!(update);

  if (!origin) {
    return;
  }

  const { x, y } = origin;
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
        },
        {
          duration: 520,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // ignore
    });
}

export function applyThemeWithTransition(theme: ThemeId, origin?: ThemeTransitionOrigin) {
  if (typeof document === "undefined") {
    return;
  }

  if (prefersReducedMotion()) {
    applyThemeDom(theme);
    return;
  }

  if (typeof document.startViewTransition === "function") {
    runViewTransition(theme, origin);
    return;
  }

  runCssFallbackTransition(() => applyThemeDom(theme));
}
