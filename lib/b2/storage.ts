import { authorizeB2, getRequiredEnv } from "@/lib/b2/client";

type B2File = {
  fileName: string;
  contentLength: number;
};

type B2ListFileNamesResponse = {
  files: B2File[];
  nextFileName?: string | null;
};

export type B2StorageUsage = {
  usedBytes: number;
  totalBytes: number;
  fileCount: number;
};

function getStorageLimitBytes() {
  const limitInGb = Number(process.env.B2_STORAGE_LIMIT_GB ?? 10);
  return Math.max(1, limitInGb) * 1024 * 1024 * 1024;
}

export type B2ListedFile = {
  fileName: string;
  contentLength: number;
};

export async function listB2FilesByPrefix(prefix: string): Promise<B2ListedFile[]> {
  const bucketId = getRequiredEnv("B2_BUCKET_ID");
  const auth = await authorizeB2();
  const files: B2ListedFile[] = [];
  let startFileName: string | undefined;
  let pageCount = 0;

  do {
    const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_list_file_names`, {
      method: "POST",
      headers: {
        Authorization: auth.authorizationToken,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        bucketId,
        maxFileCount: 10000,
        prefix,
        startFileName
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Unable to list Backblaze B2 files for prefix ${prefix}.`);
    }

    const data = (await response.json()) as B2ListFileNamesResponse;
    files.push(...data.files);
    startFileName = data.nextFileName ?? undefined;
    pageCount += 1;
  } while (startFileName && pageCount < 50);

  return files;
}

export async function getB2StorageUsage(): Promise<B2StorageUsage> {
  const [photoFiles, cosplayFiles] = await Promise.all([
    listB2FilesByPrefix("photos/"),
    listB2FilesByPrefix("cosplay/")
  ]);
  const files = [...photoFiles, ...cosplayFiles];
  const usedBytes = files.reduce((sum, file) => sum + file.contentLength, 0);

  return {
    usedBytes,
    totalBytes: getStorageLimitBytes(),
    fileCount: files.length
  };
}
