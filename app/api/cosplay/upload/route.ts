import { NextResponse } from "next/server";
import { uploadCosplayFileToB2, uploadCosplayReferenceImageToB2 } from "@/lib/b2/cosplayUpload";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { canAccessCosplayManager } from "@/lib/cosplay/access";
import { validateCosplayReferenceUpload, validateCosplayUpload } from "@/lib/cosplay/uploadValidation";
import { getCurrentProfile } from "@/services/authService";
import { getCosplayProject } from "@/services/cosplayService";

export async function POST(request: Request) {
  const profile = await getCurrentProfile();

  if (!canAccessCosplayManager(profile)) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const formData = await request.formData();
  const projectId = formData.get("projectId")?.toString();
  const file = formData.get("file");
  const purpose = formData.get("purpose")?.toString();

  if (!projectId || !(file instanceof File)) {
    return NextResponse.json({ error: "projectId e file são obrigatórios." }, { status: 400 });
  }

  const project = await getCosplayProject(projectId);

  if (!project) {
    return NextResponse.json({ error: "Projeto não encontrado." }, { status: 404 });
  }

  if (project.cosplayer_slug?.trim().toLowerCase() !== COSPLAY_OWNER_SLUG) {
    return NextResponse.json({ error: "Projeto inválido." }, { status: 403 });
  }

  const isReferenceUpload = purpose === "reference";

  const validation = isReferenceUpload ? validateCosplayReferenceUpload(file) : validateCosplayUpload(file);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    if (isReferenceUpload) {
      const uploaded = await uploadCosplayReferenceImageToB2(projectId, file);
      return NextResponse.json({
        url: uploaded.url,
        fileName: uploaded.fileName,
        width: uploaded.width,
        height: uploaded.height,
        bytes: uploaded.bytes,
        contentType: uploaded.contentType
      });
    }

    const uploaded = await uploadCosplayFileToB2(projectId, file);
    return NextResponse.json({ url: uploaded.url, fileName: uploaded.fileName });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro no upload." },
      { status: 500 }
    );
  }
}
