import type { EventType } from "@/lib/types";

export function getEventTypeLabel(type: EventType | null | undefined) {
  if (type === "ensaios") {
    return "Ensaio";
  }

  if (type === "eventos") {
    return "Evento";
  }

  return "Vitrine";
}

export function getEventTypeBadgeClass(type: EventType | null | undefined) {
  if (type === "ensaios") {
    return "border-sky-400/35 bg-sky-500/10 text-sky-100/85";
  }

  if (type === "eventos") {
    return "border-[#ff6600]/35 bg-[#ff6600]/10 text-[#ff9a3d]";
  }

  return "border-white/15 bg-white/5 text-white/55";
}
