import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/services/authService";
import { createCollaboratorCustomFolder, deleteCollaboratorCustomFolder } from "@/services/collaboratorCustomFolderService";
import { isCollaboratorCosplayerSlug } from "@/services/collaboratorCosplayerService";

export async function POST(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { slug?: string };
  const slug = body.slug?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
  }

  const isCollaborator = await isCollaboratorCosplayerSlug(slug);

  if (!isCollaborator) {
    return NextResponse.json({ error: "Ative Colaborador antes de criar pasta própria." }, { status: 400 });
  }

  try {
    const result = await createCollaboratorCustomFolder(slug);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível criar a pasta." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { slug?: string };
  const slug = body.slug?.trim();

  if (!slug) {
    return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
  }

  try {
    const result = await deleteCollaboratorCustomFolder(slug);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Não foi possível apagar a pasta." },
      { status: 400 }
    );
  }
}
