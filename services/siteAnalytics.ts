import {
  buildSiteDayRange,
  getSiteAnalyticsDay
} from "@/lib/analytics/siteDay";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { resetPhotoEngagementAnalytics } from "@/services/photos/analytics";
import {
  countSiteVisitNotificationsForDay,
  getSiteVisitNotificationDailyCounts,
  recordSiteVisitNotification
} from "@/services/siteVisitNotificationService";
import type { SiteDailyView } from "@/lib/types";

function isMissingSiteDailyViewsTable(message: string) {
  return /site_daily_views/i.test(message) && /(does not exist|could not find|schema cache)/i.test(message);
}

async function incrementSiteDailyViewsTable(day: string) {
  const supabase = createServiceRoleClient();
  const { data: row, error: readError } = await supabase
    .from("site_daily_views")
    .select("views")
    .eq("day", day)
    .maybeSingle();

  if (readError) {
    if (isMissingSiteDailyViewsTable(readError.message)) {
      return;
    }

    console.error("site_daily_views read failed:", readError.message);
    return;
  }

  if (row) {
    const { error } = await supabase
      .from("site_daily_views")
      .update({ views: (row.views ?? 0) + 1 })
      .eq("day", day);

    if (error) {
      console.error("site_daily_views update failed:", error.message);
    }

    return;
  }

  const { error } = await supabase.from("site_daily_views").insert({ day, views: 1 });

  if (error) {
    console.error("site_daily_views insert failed:", error.message);
  }
}

export async function incrementSiteDailyView(day = getSiteAnalyticsDay(), pagePath = "/") {
  const supabase = createServiceRoleClient();

  await recordSiteVisitNotification(pagePath);

  const { error } = await supabase.rpc("increment_site_daily_views", { view_day: day });

  if (error) {
    console.error("increment_site_daily_views failed:", error.message);
    await incrementSiteDailyViewsTable(day);
  }
}

async function getSiteDailyViewsFromTable(limitDays: number): Promise<Map<string, number>> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("site_daily_views")
    .select("day, views")
    .order("day", { ascending: false })
    .limit(limitDays);

  if (error) {
    if (isMissingSiteDailyViewsTable(error.message)) {
      return new Map();
    }

    throw new Error(error.message);
  }

  return new Map(
    (data ?? []).map((row) => [String(row.day), row.views ?? 0])
  );
}

async function getTodaySiteViewsFromTable(today: string) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("site_daily_views").select("views").eq("day", today).maybeSingle();

  if (error) {
    if (isMissingSiteDailyViewsTable(error.message)) {
      return 0;
    }

    throw new Error(error.message);
  }

  return data?.views ?? 0;
}

export async function getSiteDailyViews(limitDays = 14): Promise<SiteDailyView[]> {
  const today = getSiteAnalyticsDay();
  const days = buildSiteDayRange(today, limitDays);
  const [tableCounts, notificationCounts] = await Promise.all([
    getSiteDailyViewsFromTable(limitDays),
    getSiteVisitNotificationDailyCounts(days)
  ]);

  return days
    .map((day) => ({
      day,
      views: Math.max(tableCounts.get(day) ?? 0, notificationCounts.get(day) ?? 0)
    }))
    .filter((row) => row.views > 0);
}

export async function getTodaySiteViews(): Promise<number> {
  const today = getSiteAnalyticsDay();
  const [tableViews, notificationViews] = await Promise.all([
    getTodaySiteViewsFromTable(today),
    countSiteVisitNotificationsForDay(today)
  ]);

  return Math.max(tableViews, notificationViews);
}

export async function resetSiteDailyViews() {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("site_daily_views").delete().not("day", "is", null);

  if (error) {
    if (isMissingSiteDailyViewsTable(error.message)) {
      return;
    }

    throw new Error(error.message);
  }
}

export async function resetPublicAnalytics() {
  const { resetSiteVisitNotifications } = await import("@/services/siteVisitNotificationService");
  await Promise.all([resetPhotoEngagementAnalytics(), resetSiteDailyViews(), resetSiteVisitNotifications()]);
}
