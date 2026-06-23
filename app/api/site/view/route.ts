import { NextResponse } from "next/server";
import { getSiteAnalyticsDay } from "@/lib/analytics/siteDay";
import { incrementSiteDailyView } from "@/services/siteAnalytics";
import { normalizeSiteVisitPagePath } from "@/services/siteVisitNotificationService";

type ViewBody = {
  path?: string;
};

export async function POST(request: Request) {
  let pagePath = "/";

  try {
    const body = (await request.json()) as ViewBody;

    if (typeof body.path === "string") {
      pagePath = normalizeSiteVisitPagePath(body.path);
    }
  } catch {
    // Empty body is valid.
  }

  await incrementSiteDailyView(getSiteAnalyticsDay(), pagePath);
  return NextResponse.json({ ok: true });
}
