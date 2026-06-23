import { NextResponse } from "next/server";
import { uploadUserAvatarToB2, validateUserAvatarUpload } from "@/lib/b2/avatarUpload";
import { requireActiveUser } from "@/services/authService";

export async function POST(request: Request) {
  const profile = await requireActiveUser();

  if (!profile) {
    return NextResponse.json({ error: "Faça login com uma conta aprovada." }, { status: 401 });
  }

  const canUploadCustomAvatar = Boolean(
    profile.profile_theme_id?.trim() || profile.is_site_owner || profile.role === "admin"
  );

  if (!canUploadCustomAvatar && !profile.linked_cosplayer_slug?.trim()) {
    return NextResponse.json({ error: "Seu perfil não permite upload de avatar personalizado." }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Arquivo obrigatório." }, { status: 400 });
  }

  const validation = validateUserAvatarUpload(file);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const uploaded = await uploadUserAvatarToB2(profile.id, file);
    return NextResponse.json({ url: uploaded.url, fileName: uploaded.fileName });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro no upload." },
      { status: 500 }
    );
  }
}
