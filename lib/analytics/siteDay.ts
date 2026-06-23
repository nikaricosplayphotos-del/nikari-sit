const SITE_TIMEZONE = "America/Sao_Paulo";

export function getSiteAnalyticsDay(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SITE_TIMEZONE }).format(date);
}

export function subtractSiteDays(day: string, amount: number): string {
  const [year, month, date] = day.split("-").map(Number);

  if (!year || !month || !date) {
    return day;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, date, 12));
  utcDate.setUTCDate(utcDate.getUTCDate() - amount);
  return getSiteAnalyticsDay(utcDate);
}

export function buildSiteDayRange(endDay: string, count: number): string[] {
  const days: string[] = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(subtractSiteDays(endDay, offset));
  }

  return days;
}

export function getSiteDayUtcStart(day: string): string {
  return `${day}T03:00:00.000Z`;
}

export function getSiteDayUtcEndExclusive(day: string): string {
  const [year, month, date] = day.split("-").map(Number);

  if (!year || !month || !date) {
    return day;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, date + 1, 12));
  return getSiteDayUtcStart(getSiteAnalyticsDay(utcDate));
}

export function formatSiteAnalyticsDayLabel(day: string): string {
  const [year, month, date] = day.split("-").map(Number);

  if (!year || !month || !date) {
    return day;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SITE_TIMEZONE,
    day: "2-digit",
    month: "short"
  }).format(new Date(Date.UTC(year, month - 1, date, 12)));
}
