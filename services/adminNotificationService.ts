import type { AdminNotificationItem } from "@/lib/types";
import {
  getDownloadNotifications,
  markDownloadNotificationsRead,
  resetDownloadNotifications
} from "@/services/downloadNotificationService";
import {
  getSiteVisitNotifications,
  markSiteVisitNotificationsRead,
  resetSiteVisitNotifications
} from "@/services/siteVisitNotificationService";

export async function getAdminNotifications(limit = 20) {
  const fetchLimit = Math.min(Math.max(limit, 1), 50);
  const [downloads, visits] = await Promise.all([
    getDownloadNotifications(fetchLimit),
    getSiteVisitNotifications(fetchLimit)
  ]);

  const notifications = [
    ...downloads.notifications.map((item) => ({ kind: "download" as const, ...item })),
    ...visits.notifications.map((item) => ({ kind: "site_visit" as const, ...item }))
  ]
    .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
    .slice(0, fetchLimit) as AdminNotificationItem[];

  return {
    notifications,
    unreadCount: downloads.unreadCount + visits.unreadCount
  };
}

export async function markAdminNotificationsRead(options: { ids?: string[]; all?: boolean }) {
  await Promise.all([markDownloadNotificationsRead(options), markSiteVisitNotificationsRead(options)]);
}

export async function clearAdminNotifications() {
  await Promise.all([resetDownloadNotifications(), resetSiteVisitNotifications()]);
}
