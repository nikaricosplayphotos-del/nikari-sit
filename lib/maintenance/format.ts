const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

export function formatMaintenanceStartedAt(iso: string | null, locale = "pt-BR") {
  if (!iso) return null;

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
}

export function formatMaintenanceDuration(iso: string | null, now = Date.now()) {
  if (!iso) return null;

  const startedAt = new Date(iso).getTime();
  if (Number.isNaN(startedAt)) return null;

  const elapsed = Math.max(0, now - startedAt);

  if (elapsed < MINUTE_MS) {
    return "menos de 1 minuto";
  }

  if (elapsed < HOUR_MS) {
    const minutes = Math.floor(elapsed / MINUTE_MS);
    return `${minutes} minuto${minutes === 1 ? "" : "s"}`;
  }

  if (elapsed < DAY_MS) {
    const hours = Math.floor(elapsed / HOUR_MS);
    const minutes = Math.floor((elapsed % HOUR_MS) / MINUTE_MS);
    if (minutes === 0) {
      return `${hours} hora${hours === 1 ? "" : "s"}`;
    }
    return `${hours}h ${minutes}min`;
  }

  const days = Math.floor(elapsed / DAY_MS);
  const hours = Math.floor((elapsed % DAY_MS) / HOUR_MS);
  if (hours === 0) {
    return `${days} dia${days === 1 ? "" : "s"}`;
  }
  return `${days}d ${hours}h`;
}
