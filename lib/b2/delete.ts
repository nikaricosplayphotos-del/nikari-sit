import { authorizeB2, getRequiredEnv, type B2AuthorizeResponse } from "@/lib/b2/client";
import { getB2PublicBaseFromPhotoUrl } from "@/lib/b2/publicUrl";

type B2FileVersion = {
  fileId: string;
  fileName: string;
};

type B2ListFileVersionsResponse = {
  files: B2FileVersion[];
  nextFileName?: string | null;
};

export type B2DeleteFilesResult = {
  deleted: string[];
  failed: string[];
};

export function b2FileNameFromPublicUrl(url: string | null | undefined) {
  if (!url) {
    return null;
  }

  const publicBase = getB2PublicBaseFromPhotoUrl(url);

  if (!publicBase || !url.startsWith(`${publicBase}/`)) {
    return null;
  }

  return decodeURIComponent(url.slice(publicBase.length + 1));
}

function collectUniqueFileNames(fileNames: Array<string | null | undefined>) {
  const unique = new Set<string>();

  for (const fileName of fileNames) {
    const trimmed = fileName?.trim();

    if (!trimmed || trimmed.startsWith("pending/")) {
      continue;
    }

    unique.add(trimmed);
  }

  return Array.from(unique);
}

async function listFileVersions(
  auth: B2AuthorizeResponse,
  bucketId: string,
  fileName: string
): Promise<B2FileVersion[]> {
  const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_list_file_versions`, {
    method: "POST",
    headers: {
      Authorization: auth.authorizationToken,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      bucketId,
      startFileName: fileName,
      maxFileCount: 100
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Unable to list Backblaze B2 versions for ${fileName}.`);
  }

  const data = (await response.json()) as B2ListFileVersionsResponse;

  return data.files.filter((file) => file.fileName === fileName);
}

async function deleteFileVersion(auth: B2AuthorizeResponse, fileName: string, fileId: string) {
  const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_delete_file_version`, {
    method: "POST",
    headers: {
      Authorization: auth.authorizationToken,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ fileName, fileId }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Unable to delete Backblaze B2 file ${fileName}.`);
  }
}

async function deleteB2FileByName(auth: B2AuthorizeResponse, bucketId: string, fileName: string) {
  const versions = await listFileVersions(auth, bucketId, fileName);

  if (!versions.length) {
    return;
  }

  for (const version of versions) {
    await deleteFileVersion(auth, version.fileName, version.fileId);
  }
}

export async function deleteB2Files(
  fileNames: Array<string | null | undefined>
): Promise<B2DeleteFilesResult> {
  const targets = collectUniqueFileNames(fileNames);

  if (!targets.length) {
    return { deleted: [], failed: [] };
  }

  const auth = await authorizeB2();
  const bucketId = getRequiredEnv("B2_BUCKET_ID");
  const deleted: string[] = [];
  const failed: string[] = [];

  for (const fileName of targets) {
    try {
      await deleteB2FileByName(auth, bucketId, fileName);
      deleted.push(fileName);
    } catch (error) {
      console.error(`B2 delete failed for ${fileName}:`, error);
      failed.push(fileName);
    }
  }

  return { deleted, failed };
}
