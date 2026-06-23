import type { Event } from "@/lib/types";
import type { ReactNode } from "react";

export type HomeStatItem = {
  label: string;
  value: string;
  icon: ReactNode;
};

function formatStat(value: number, exact = false) {
  const formatted = new Intl.NumberFormat("pt-BR").format(value);
  return exact ? formatted : `${formatted}+`;
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M8.5 7.5 10 5h4l1.5 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2h3.5Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M5 6h14v12H5V6Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="m7.5 15 3-3 2.2 2.2 1.8-1.8L18 16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EventIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M7 4v3M17 4v3M5 8h14M6 6h12a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M12 21c3.2 0 5.8-2.3 5.8-5.7 0-2.5-1.4-4.3-3.2-6.2-.8 1.7-1.8 2.5-2.9 3.1.3-2.5-.7-5.1-3-7.2-.2 3.7-2.5 5.4-2.5 9.8C6.2 18.4 8.8 21 12 21Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function buildHomeStats(
  events: Event[],
  totals: { photoCount: number; searchableTagCount: number }
): HomeStatItem[] {
  return [
    { label: "Fotos registradas", value: formatStat(totals.photoCount), icon: <CameraIcon /> },
    { label: "Coleções disponíveis", value: formatStat(events.length), icon: <GalleryIcon /> },
    {
      label: "Eventos cobertos",
      value: formatStat(events.filter((event) => event.type === "eventos").length),
      icon: <EventIcon />
    },
    { label: "Tags pesquisáveis", value: formatStat(totals.searchableTagCount, true), icon: <FlameIcon /> }
  ];
}
