import "./linked-profile-indicator.css";

type LinkedProfileIndicatorProps = {
  /** Whether an account is officially linked to this cosplayer profile. */
  linked: boolean;
  className?: string;
};

const COPY = {
  linked: {
    label: "Perfil Vinculado",
    tooltip: "Esta conta está conectada ao perfil oficial do cosplayer."
  },
  unlinked: {
    label: "Nenhum Perfil Vinculado",
    tooltip: "Nenhum perfil de cosplayer está vinculado a esta conta."
  }
} as const;

/**
 * Custom glyph blending a faceted gem/diamond silhouette (◈ / ◇) with a camera
 * aperture iris, a central connection node and a sparkle. Theme colors are
 * inherited via `currentColor` + CSS variables, so the same component adapts to
 * every profile card skin. Not an emoji — fully drawn in SVG.
 */
function LinkedProfileGlyph({ linked }: { linked: boolean }) {
  return (
    <svg
      className="linked-profile-indicator__glyph"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="lpi-frame" d="M12 1.8 L22.2 12 L12 22.2 L1.8 12 Z" />
      {linked ? (
        <>
          <circle className="lpi-iris" cx="12" cy="12" r="4.4" />
          <path
            className="lpi-blades"
            d="M16.4 12 L13.1 13.9 M14.2 15.8 L10.9 13.9 M9.8 15.8 L9.8 12 M7.6 12 L10.9 10.1 M9.8 8.2 L13.1 10.1 M14.2 8.2 L14.2 12"
          />
          <circle className="lpi-core" cx="12" cy="12" r="1.55" />
          <path
            className="lpi-spark"
            d="M19.4 2.8 C19.6 4.45 20.15 5 21.8 5.2 C20.15 5.4 19.6 5.95 19.4 7.6 C19.2 5.95 18.65 5.4 17 5.2 C18.65 5 19.2 4.45 19.4 2.8 Z"
          />
        </>
      ) : (
        <circle className="lpi-core" cx="12" cy="12" r="1.45" />
      )}
    </svg>
  );
}

export function LinkedProfileIndicator({ linked, className }: LinkedProfileIndicatorProps) {
  const copy = linked ? COPY.linked : COPY.unlinked;
  const stateClass = linked ? "is-linked" : "is-unlinked";

  return (
    <span
      className={["linked-profile-indicator", stateClass, className].filter(Boolean).join(" ")}
      tabIndex={0}
      role="note"
      aria-label={`${copy.label}. ${copy.tooltip}`}
    >
      <span className="linked-profile-indicator__chip">
        <LinkedProfileGlyph linked={linked} />
        <span className="linked-profile-indicator__label">{copy.label}</span>
        {linked ? <span className="linked-profile-indicator__shimmer" aria-hidden="true" /> : null}
      </span>

      <span className="linked-profile-indicator__tooltip" role="tooltip">
        <span className="linked-profile-indicator__tooltip-title">{copy.label}</span>
        <span className="linked-profile-indicator__tooltip-text">{copy.tooltip}</span>
      </span>
    </span>
  );
}
