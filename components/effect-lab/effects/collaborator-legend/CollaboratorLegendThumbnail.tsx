import "./collaborator-legend-thumbnail.css";

/** Compact preview of the classic collaborator inset border. */
export function CollaboratorLegendThumbnail() {
  return (
    <div className="clt" aria-hidden>
      <span className="clt-aura" />
      <span className="clt-frame" />
      <span className="clt-corner clt-corner--tl" />
      <span className="clt-corner clt-corner--tr" />
      <span className="clt-corner clt-corner--bl" />
      <span className="clt-corner clt-corner--br" />
      <span className="clt-halo" />
      <span className="clt-crest">
        <svg viewBox="0 0 12 14" className="clt-crest__svg">
          <path
            fill="currentColor"
            d="M6 1.2c.4 1.1.9 1.8 1.6 2.4-.8-.1-1.5.1-2.1.6.6.2 1.2.7 1.5 1.3.3-.6.9-1.1 1.5-1.3-.6-.5-1.3-.7-2.1-.6.7-.6 1.2-1.3 1.6-2.4Z"
          />
        </svg>
      </span>
    </div>
  );
}
