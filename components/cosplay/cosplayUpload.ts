type CosplayUploadResponse = {
  url: string;
  error?: string;
  width?: number;
  height?: number;
  bytes?: number;
  contentType?: string;
};

async function postCosplayUpload(projectId: string, file: File, purpose?: "reference") {
  const formData = new FormData();
  formData.set("projectId", projectId);
  formData.set("file", file);
  if (purpose) {
    formData.set("purpose", purpose);
  }

  const response = await fetch("/api/cosplay/upload", { method: "POST", body: formData });
  const payload = (await response.json()) as CosplayUploadResponse;

  if (!response.ok || !payload.url) {
    throw new Error(payload.error ?? "Falha no upload.");
  }

  return payload.url;
}

export async function uploadCosplayFile(projectId: string, file: File) {
  return postCosplayUpload(projectId, file);
}

export async function uploadCosplayReferenceFile(projectId: string, file: File) {
  return postCosplayUpload(projectId, file, "reference");
}
