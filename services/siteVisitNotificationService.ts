import { createServiceRoleClient } from "@/lib/supabase/server";
import type { SiteVisitNotification } from "@/lib/types";
import {
  getSiteAnalyticsDay,
  getSiteDayUtcEndExclusive,
  getSiteDayUtcStart
} from "@/lib/analytics/siteDay";

const EMPTY_NOTIFICATIONS = {
  notifications: [] as SiteVisitNotification[],
  unreadCount: 0
};

function isMissingSiteVisitNotificationsTable(message: string) {
  return /site_visit_notifications/i.test(message) && /(does not exist|could not find|schema cache)/i.test(message);
}

export function normalizeSiteVisitPagePath(path: string) {
  const trimmed = path.trim();

  if (!trimmed || trimmed === "/") {
    return "/";
  }

  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.slice(0, 240);
}

export async function recordSiteVisitNotification(pagePath: string) {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("site_visit_notifications").insert({
    page_path: normalizeSiteVisitPagePath(pagePath)
  });

  if (error) {
    console.error("site_visit_notifications insert failed:", error.message);
  }
}

export async function getSiteVisitNotifications(limit = 20) {
  const supabase = createServiceRoleClient();

  const [{ data: notifications, error }, { count, error: countError }] = await Promise.all([
    supabase
      .from("site_visit_notifications")
      .select("id, page_path, created_at, read_at")
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase.from("site_visit_notifications").select("id", { count: "exact", head: true }).is("read_at", null)
  ]);

  if (error) {
    if (isMissingSiteVisitNotificationsTable(error.message)) {
      return EMPTY_NOTIFICATIONS;
    }

    throw new Error(error.message);
  }

  if (countError) {
    if (isMissingSiteVisitNotificationsTable(countError.message)) {
      return EMPTY_NOTIFICATIONS;
    }

    throw new Error(countError.message);
  }

  return {
    notifications: (notifications ?? []) as SiteVisitNotification[],
    unreadCount: count ?? 0
  };
}

export async function markSiteVisitNotificationsRead(options: { ids?: string[]; all?: boolean }) {
  const supabase = createServiceRoleClient();
  const readAt = new Date().toISOString();

  let query = supabase.from("site_visit_notifications").update({ read_at: readAt }).is("read_at", null);

  if (!options.all && options.ids?.length) {
    query = query.in("id", options.ids);
  }

  const { error } = await query;

  if (error) {
    throw new Error(error.message);
  }
}

export async function resetSiteVisitNotifications() {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("site_visit_notifications").delete().not("id", "is", null);

  if (error) {
    throw new Error(error.message);
  }
}

export async function countSiteVisitNotificationsForDay(day: string) {
  const supabase = createServiceRoleClient();
  const { count, error } = await supabase
    .from("site_visit_notifications")
    .select("id", { count: "exact", head: true })
    .gte("created_at", getSiteDayUtcStart(day))
    .lt("created_at", getSiteDayUtcEndExclusive(day));

  if (error) {
    if (isMissingSiteVisitNotificationsTable(error.message)) {
      return 0;
    }

    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getSiteVisitNotificationDailyCounts(days: string[]) {
  if (!days.length) {
    return new Map<string, number>();
  }

  const supabase = createServiceRoleClient();
  const oldestDay = days[0];
  const newestDay = days[days.length - 1];
  const { data, error } = await supabase
    .from("site_visit_notifications")
    .select("created_at")
    .gte("created_at", getSiteDayUtcStart(oldestDay))
    .lt("created_at", getSiteDayUtcEndExclusive(newestDay));

  if (error) {
    if (isMissingSiteVisitNotificationsTable(error.message)) {
      return new Map(days.map((day) => [day, 0]));
    }

    throw new Error(error.message);
  }

  const counts = new Map(days.map((day) => [day, 0]));

  for (const row of data ?? []) {
    const day = getSiteAnalyticsDay(new Date(String(row.created_at)));
    if (counts.has(day)) {
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }
  }

  return counts;
}
