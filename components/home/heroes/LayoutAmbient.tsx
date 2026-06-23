export function LayoutAmbient() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,color-mix(in_srgb,var(--accent)_5%,transparent),transparent_68%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--graphite)_55%,transparent),transparent)]" />
    </div>
  );
}
