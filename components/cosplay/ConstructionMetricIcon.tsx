import type { ConstructionProgressSectionId } from "@/lib/cosplay/constructionProgress";

const iconClass = "h-3.5 w-3.5 shrink-0 text-foreground/45";

export function ReferenceMetricIcon() {
  return (
    <svg viewBox="0 0 16 16" className={iconClass} aria-hidden fill="none">
      <rect x="2.5" y="3" width="11" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="6" cy="6.5" r="1.1" fill="currentColor" opacity="0.55" />
      <path d="M3.5 11.5 6.2 8.8l2.1 2.1L12.5 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


export function ConstructionMetricIcon({ id }: { id: ConstructionProgressSectionId }) {
  switch (id) {
    case "materiais":
      return (
        <svg viewBox="0 0 16 16" className={iconClass} aria-hidden fill="none">
          <path
            d="M2.5 5.5 8 2.5l5.5 3v5L8 13.5l-5.5-3v-5Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M8 6v7.5M2.5 5.5 8 8.5 13.5 5.5" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      );
    case "tecidos":
      return (
        <svg viewBox="0 0 16 16" className={iconClass} aria-hidden fill="none">
          <path
            d="M3 4.5c2.2-1.2 4.5-1.2 6.6 0 1.2.7 2.5.9 3.9.6v6.4c-1.4.3-2.7.1-3.9-.6-2.1-1.2-4.4-1.2-6.6 0V4.5Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M6.5 6.5v5M9.5 7v4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case "peruca":
      return (
        <svg viewBox="0 0 16 16" className={iconClass} aria-hidden fill="none">
          <path
            d="M4.5 9.5c0-2.5 1.6-4.5 3.5-4.5s3.5 2 3.5 4.5"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M3.5 9.2c.8 2.2 2.6 3.3 4.5 3.3s3.7-1.1 4.5-3.3"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path d="M6 6.2c.4-.5 1-.8 1.6-.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case "maquiagem":
      return (
        <svg viewBox="0 0 16 16" className={iconClass} aria-hidden fill="none">
          <path d="M4 12.5h8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path
            d="M6.5 12.5V8.2c0-1.2.9-2.2 2-2.2h0c1.1 0 2 1 2 2.2v4.3"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M8 4.5v1.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
  }
}
