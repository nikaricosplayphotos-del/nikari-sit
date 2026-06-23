type InstagramBrandLinkProps = {
  className?: string;
};

export function InstagramBrandLink({ className = "" }: InstagramBrandLinkProps) {
  return (
    <a
      href="https://instagram.com/nikari.cos"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Instagram @Nikari.cos"
      className={`instagram-brand-link group inline-flex flex-col items-center gap-1 rounded-xl px-3.5 py-1.5 transition duration-200 hover:-translate-y-px ${className}`}
    >
      <span
        className="instagram-brand-text whitespace-nowrap text-[0.98rem] leading-none tracking-[0.01em]"
        style={{
          fontFamily: 'var(--font-pacifico), "Segoe Script", cursive'
        }}
      >
        Instagram ↗
      </span>
      <span aria-hidden="true" className="instagram-brand-line h-0.5 w-full rounded-full" />
    </a>
  );
}
