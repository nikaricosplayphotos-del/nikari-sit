import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/services/authService";
import {
  listCollaboratorCosplayers,
  setCollaboratorCosplayer,
  setCollaboratorTheme
} from "@/services/collaboratorCosplayerService";
import { discoverCustomCollaboratorFolderIds } from "@/services/collaboratorCustomFolderService";

async function buildState() {
  const [collaborators, customFolderIds] = await Promise.all([
    listCollaboratorCosplayers(),
    Promise.resolve(discoverCustomCollaboratorFolderIds())
  ]);

  const themeBySlug: Record<string, string | null> = {};
  for (const entry of collaborators) {
    themeBySlug[entry.slug] = entry.theme_id;
  }

  return {
    slugs: collaborators.map((entry) => entry.slug),
    themeBySlug,
    customFolderIds
  };
}

export async function GET() {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  return NextResponse.json(await buildState());
}

export async function PUT(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as {
    slug?: string;
    enabled?: boolean;
    themeId?: string | null;
  };
  const slug = body.slug?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
  }

  const isThemeUpdate = "themeId" in body;
  const isMembershipUpdate = typeof body.enabled === "boolean";

  if (!isThemeUpdate && !isMembershipUpdate) {
    return NextResponse.json({ error: "Informe enabled ou themeId." }, { status: 400 });
  }

  try {
    if (isMembershipUpdate) {
      await setCollaboratorCosplayer(slug, body.enabled as boolean);
    }

    if (isThemeUpdate) {
      await setCollaboratorTheme(slug, body.themeId ?? null);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível atualizar Colaborador." },
      { status: 400 }
    );
  }

  return NextResponse.json(await buildState());
}
