type PhotoCardMetaProps = {
  eventLabel: string;
};

/** Vitrine home footer — event name only, centered. Tags stay in the lightbox panel. */
export function PhotoCardMeta({ eventLabel }: PhotoCardMetaProps) {
  return (
    <p className="truncate text-center font-display text-[8px] font-black uppercase tracking-[0.1em] text-foreground sm:text-[11px] sm:tracking-[0.12em]">
      {eventLabel}
    </p>
  );
}
