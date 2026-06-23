import { authorizeB2, encodeB2FileName, getPublicB2Url, getUploadUrl, slugifyUploadName } from "@/lib/b2/client";

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateUserAvatarUpload(file: File) {
  if (!AVATAR_TYPES.has(file.type)) {
    return { ok: false as const, error: "Use JPG, PNG ou WebP." };
  }

  if (file.size > AVATAR_MAX_BYTES) {
    return { ok: false as const, error: "A imagem deve ter no máximo 5 MB." };
  }

  return { ok: true as const };
}

export async function uploadUserAvatarToB2(userId: string, file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = slugifyUploadName(file.name);
  const fileName = `avatars/${userId}/${crypto.randomUUID()}-${safeName}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const auth = await authorizeB2();
  const upload = await getUploadUrl(auth);

  const response = await fetch(upload.uploadUrl, {
    method: "POST",
    headers: {
      Authorization: upload.authorizationToken,
      "Content-Type": file.type || "image/jpeg",
      "X-Bz-File-Name": encodeB2FileName(fileName),
      "Content-Length": String(bytes.length),
      "X-Bz-Content-Sha1": "do_not_verify"
    },
    body: bytes
  });

  if (!response.ok) {
    throw new Error("Não foi possível enviar a foto de perfil.");
  }

  return {
    fileName,
    url: getPublicB2Url(fileName)
  };
}
