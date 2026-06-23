export type B2AuthorizeResponse = {
  authorizationToken: string;
  apiUrl: string;
  downloadUrl: string;
};

export type B2UploadUrlResponse = {
  uploadUrl: string;
  authorizationToken: string;
};

export type B2UploadResponse = {
  fileName: string;
};

export function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

export function getPublicB2Url(fileName: string) {
  const publicUrl = getRequiredEnv("B2_PUBLIC_URL").replace(/\/$/, "");
  return `${publicUrl}/${fileName}`;
}

export async function authorizeB2(): Promise<B2AuthorizeResponse> {
  const keyId = getRequiredEnv("B2_KEY_ID");
  const applicationKey = getRequiredEnv("B2_APPLICATION_KEY");
  const credentials = Buffer.from(`${keyId}:${applicationKey}`).toString("base64");

  const response = await fetch("https://api.backblazeb2.com/b2api/v2/b2_authorize_account", {
    headers: {
      Authorization: `Basic ${credentials}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Unable to authorize Backblaze B2 account.");
  }

  return response.json();
}

export async function getUploadUrl(auth: B2AuthorizeResponse): Promise<B2UploadUrlResponse> {
  const bucketId = getRequiredEnv("B2_BUCKET_ID");

  const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: "POST",
    headers: {
      Authorization: auth.authorizationToken,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ bucketId }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Unable to get Backblaze B2 upload URL.");
  }

  return response.json();
}

export function encodeB2FileName(fileName: string) {
  return encodeURIComponent(fileName).replace(/%2F/g, "/");
}

export function slugifyUploadName(name: string) {
  return name
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}
