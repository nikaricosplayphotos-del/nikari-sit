import { optimizeReferenceImageBuffer } from "@/lib/cosplay/referenceImageOptimization";
import {
  authorizeB2,
  encodeB2FileName,
  getPublicB2Url,
  getUploadUrl,
  slugifyUploadName,
  type B2UploadResponse
} from "@/lib/b2/client";

function createCosplayFileName(projectId: string, originalName: string, forcedExtension?: string) {
  const extension = forcedExtension || originalName.split(".").pop()?.toLowerCase() || "bin";
  const safeName = slugifyUploadName(originalName);

  return `cosplay/${projectId}/${crypto.randomUUID()}-${safeName}.${extension}`;
}

async function uploadCosplayBytesToB2(
  projectId: string,
  bytes: Buffer,
  originalName: string,
  contentType: string,
  forcedExtension?: string
) {
  const auth = await authorizeB2();
  const upload = await getUploadUrl(auth);
  const fileName = createCosplayFileName(projectId, originalName, forcedExtension);

  const response = await fetch(upload.uploadUrl, {
    method: "POST",
    headers: {
      Authorization: upload.authorizationToken,
      "Content-Type": contentType,
      "X-Bz-File-Name": encodeB2FileName(fileName),
      "X-Bz-Content-Sha1": "do_not_verify"
    },
    body: new Uint8Array(bytes),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Unable to upload cosplay file to Backblaze B2.");
  }

  const uploaded = (await response.json()) as B2UploadResponse;

  return {
    fileName: uploaded.fileName,
    url: getPublicB2Url(uploaded.fileName)
  };
}

export async function uploadCosplayFileToB2(projectId: string, file: File | Blob, originalName?: string) {
  const name = file instanceof File ? file.name : originalName ?? "arquivo.bin";
  const bytes = Buffer.from(await file.arrayBuffer());

  return uploadCosplayBytesToB2(projectId, bytes, name, file.type || "application/octet-stream");
}

export async function uploadCosplayReferenceImageToB2(projectId: string, file: File | Blob, originalName?: string) {
  const name = file instanceof File ? file.name : originalName ?? "referencia.jpg";
  const rawBytes = Buffer.from(await file.arrayBuffer());

  let optimized;

  try {
    optimized = await optimizeReferenceImageBuffer(rawBytes);
  } catch {
    throw new Error("Não foi possível processar a imagem de referência.");
  }

  const uploaded = await uploadCosplayBytesToB2(
    projectId,
    optimized.buffer,
    name,
    optimized.contentType,
    optimized.extension
  );

  return {
    ...uploaded,
    width: optimized.width,
    height: optimized.height,
    bytes: optimized.buffer.byteLength,
    contentType: optimized.contentType
  };
}
