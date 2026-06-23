type DownloadCollaboratorNoticeProps = {
  className?: string;
  compact?: boolean;
};

export function DownloadCollaboratorNotice({ className = "", compact = false }: DownloadCollaboratorNoticeProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-accent/30 bg-gradient-to-br from-accent/14 via-accent-tint-10 to-[rgba(255,77,141,0.12)] p-3 shadow-[0_0_32px_var(--accent-glow-soft)] sm:rounded-2xl sm:p-4 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-bright to-transparent"
        aria-hidden
      />
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-accent-soft/80 sm:text-[10px] sm:tracking-[0.24em]">
        <span aria-hidden>✦</span> Lembrete carinhoso
      </p>
      <p
        className={`mt-2 font-display font-black leading-[1.35] tracking-[0.01em] ${
          compact ? "text-[15px] sm:text-lg" : "text-[15px] sm:text-xl"
        }`}
      >
        <span className="block text-foreground/88">Não esqueça de</span>
        <span className="mt-0.5 block bg-gradient-to-r from-accent-bright via-accent to-accent-soft bg-clip-text text-transparent">
          marcar o @nikari.cos
        </span>
        <span className="mt-0.5 block">
          <span className="text-foreground/88">e </span>
          <span className="bg-gradient-to-r from-accent-soft via-[#ff4d8d] to-accent-bright bg-clip-text text-transparent">
            adicionar como colaborador
          </span>
          <span className="ml-1 text-[#ff6b9d]">&lt;3</span>
        </span>
      </p>
      {!compact ? (
        <p className="mt-2 text-[11px] leading-relaxed text-foreground/50 sm:text-xs">
          Suas postagens ajudam muito — obrigado por divulgar com carinho.
        </p>
      ) : null}
    </div>
  );
}
