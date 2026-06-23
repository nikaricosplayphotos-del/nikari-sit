import { notFound, redirect } from "next/navigation";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { getCosplayProject } from "@/services/cosplayService";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function GerenciadorProjectPage({ params }: PageProps) {
  const { projectId } = await params;
  const project = await getCosplayProject(projectId);

  if (!project) {
    notFound();
  }

  redirect(`/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay/${projectId}`);
}
