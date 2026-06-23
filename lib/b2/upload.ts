import { createPreviewBuffer } from "@/lib/photos/createPreviewBuffer";
import { extractImageMetadata } from "@/lib/photos/imageMetadata";
import {
  authorizeB2,
  encodeB2FileName,
  getPublicB2Url,
  getUploadUrl,
  slugifyUploadName,
  type B2AuthorizeResponse,
  type B2UploadResponse,
  type B2UploadUrlResponse
} from "@/lib/b2/client";

export type B2UploadedFile = {
  fileName: string;
  url: string;
};

export type B2UploadedImage = B2UploadedFile & {
  previewFileName: string;
  previewUrl: string;
  width: number | null;
  height: number | null;
  file_size_bytes: number;
};

function createFileName(file: File | Blob, originalName = "image.jpg") {
  const name = file instanceof File ? file.name : originalName;
  const extension = name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = slugifyUploadName(name);

  return `photos/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}.${extension}`;
}

function createPreviewFileName() {
  return `photos/previews/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.jpg`;
}

async function uploadBufferToB2(
  auth: B2AuthorizeResponse,
  upload: B2UploadUrlResponse,
  fileName: string,
  bytes: Buffer,
  contentType: string
): Promise<B2UploadedFile> {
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
    throw new Error("Unable to upload image to Backblaze B2.");
  }

  const uploaded = (await response.json()) as B2UploadResponse;

  return {
    fileName: uploaded.fileName,
    url: getPublicB2Url(uploaded.fileName)
  };
}

export async function uploadImageWithPreviewToB2(file: File | Blob): Promise<B2UploadedImage> {
  const auth = await authorizeB2();
  const upload = await getUploadUrl(auth);
  const originalBytes = Buffer.from(await file.arrayBuffer());
  const originalFileName = createFileName(file);
  const previewFileName = createPreviewFileName();
  const imageMetadata = await extractImageMetadata(originalBytes);
  const previewBytes = await createPreviewBuffer(originalBytes, {
    width: imageMetadata.width,
    height: imageMetadata.height
  });

  const [uploaded, preview] = await Promise.all([
    uploadBufferToB2(auth, upload, originalFileName, originalBytes, file.type || "application/octet-stream"),
    (async () => {
      const previewUpload = await getUploadUrl(auth);
      return uploadBufferToB2(auth, previewUpload, previewFileName, previewBytes, "image/jpeg");
    })()
  ]);

  return {
    ...uploaded,
    previewFileName: preview.fileName,
    previewUrl: preview.url,
    width: imageMetadata.width,
    height: imageMetadata.height,
    file_size_bytes: imageMetadata.file_size_bytes
  };
}

export async function uploadImageToB2(file: File | Blob): Promise<B2UploadedFile> {
  const auth = await authorizeB2();
  const upload = await getUploadUrl(auth);
  const fileName = createFileName(file);
  const bytes = Buffer.from(await file.arrayBuffer());

  return uploadBufferToB2(auth, upload, fileName, bytes, file.type || "application/octet-stream");
}

export async function uploadPreviewBufferToB2(previewBytes: Buffer): Promise<B2UploadedFile> {
  const auth = await authorizeB2();
  const upload = await getUploadUrl(auth);
  const previewFileName = createPreviewFileName();

  return uploadBufferToB2(auth, upload, previewFileName, previewBytes, "image/jpeg");
}

export type B2UploadedPreview = {
  previewFileName: string;
  previewUrl: string;
};

export async function createAndUploadPreviewFromBytes(originalBytes: Buffer): Promise<B2UploadedPreview> {
  const imageMetadata = await extractImageMetadata(originalBytes);
  const previewBytes = await createPreviewBuffer(originalBytes, {
    width: imageMetadata.width,
    height: imageMetadata.height
  });
  const preview = await uploadPreviewBufferToB2(previewBytes);

  return {
    previewFileName: preview.fileName,
    previewUrl: preview.url
  };
}

/** @deprecated Use createAndUploadPreviewFromBytes */
export async function createAndUploadVariantsFromBytes(originalBytes: Buffer): Promise<B2UploadedPreview> {
  return createAndUploadPreviewFromBytes(originalBytes);
}
