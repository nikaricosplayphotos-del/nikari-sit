import { notFound } from "next/navigation";
import { CosplayProjectWorkspace } from "@/components/cosplay/CosplayProjectWorkspace";
import { assertCosplayRouteSlug } from "@/lib/cosplay/access";
import { getCosplayAccessState } from "@/lib/cosplay/serverAccess";
import { getCosplayProjectBundle } from "@/services/cosplayService";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string; projectId: string }>;
};

export default async function CosplayProjectPage({ params }: PageProps) {
  const { slug, projectId } = await params;

  if (!assertCosplayRouteSlug(slug)) {
    notFound();
  }

  const { canAccess, cosplayBasePath } = await getCosplayAccessState();

  if (!canAccess) {
    notFound();
  }

  const bundle = await getCosplayProjectBundle(projectId);

  if (!bundle) {
    notFound();
  }

  return <CosplayProjectWorkspace bundle={bundle} basePath={cosplayBasePath} />;
}
