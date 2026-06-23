"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";

type ThemeToggleProps = {
  className?: string;
  compact?: boolean;
};

function SunIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3.25v2.1M12 18.65v2.1M3.25 12h2.1M18.65 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M5.8 18.2l1.5-1.5M16.7 7.3l1.5-1.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M15.8 4.2a7.5 7.5 0 1 0 4 13 6.2 6.2 0 0 1-4-13Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ThemeToggle({ className = "", compact = false }: ThemeToggleProps) {
  const { isLight, toggleTheme } = useTheme();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const label = compact ? (isLight ? "Escuro" : "Claro") : isLight ? "Modo escuro" : "Modo claro";

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`theme-toggle group ${compact ? "theme-toggle--compact" : ""} ${className}`}
      aria-label={isLight ? "Ativar modo escuro" : "Ativar modo claro"}
      aria-pressed={isLight}
    >
      <span className="theme-toggle__switch" aria-hidden>
        <motion.span
          className="theme-toggle__knob"
          transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.72 }}
          animate={{ x: isLight ? "calc(100% + 4px)" : 0 }}
        />
        <span className="theme-toggle__icon theme-toggle__icon--sun">
          <SunIcon />
        </span>
        <span className="theme-toggle__icon theme-toggle__icon--moon">
          <MoonIcon />
        </span>
      </span>

      <span className="theme-toggle__label-wrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={label}
            className="theme-toggle__label"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
