import { notFound } from "next/navigation";
import { CosplayDashboard } from "@/components/cosplay/CosplayDashboard";
import { assertCosplayRouteSlug } from "@/lib/cosplay/access";
import { getCosplayAccessState } from "@/lib/cosplay/serverAccess";
import { listCosplayProjects } from "@/services/cosplayService";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CosplayDashboardPage({ params }: PageProps) {
  const { slug } = await params;

  if (!assertCosplayRouteSlug(slug)) {
    notFound();
  }

  const { canAccess } = await getCosplayAccessState();

  if (!canAccess) {
    notFound();
  }

  let projects: Awaited<ReturnType<typeof listCosplayProjects>> = [];

  try {
    projects = await listCosplayProjects();
  } catch (error) {
    console.error("[cosplay-dashboard] listCosplayProjects failed:", error);
  }

  return <CosplayDashboard projects={projects} />;
}
