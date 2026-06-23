export function getB2PublicBaseFromPhotoUrl(fullUrl: string | null | undefined): string | null {
  if (!fullUrl) {
    return null;
  }

  const envBase =
    process.env.B2_PUBLIC_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_B2_PUBLIC_URL?.replace(/\/$/, "");

  if (envBase && fullUrl.startsWith(`${envBase}/`)) {
    return envBase;
  }

  const photosIndex = fullUrl.indexOf("/photos/");

  if (photosIndex !== -1) {
    return fullUrl.slice(0, photosIndex);
  }

  return null;
}

export function getB2PublicUrlFromKey(fullUrl: string | null | undefined, key: string | null | undefined) {
  if (!fullUrl || !key?.trim()) {
    return null;
  }

  const base = getB2PublicBaseFromPhotoUrl(fullUrl);

  if (!base) {
    return null;
  }

  return `${base}/${key.replace(/^\//, "")}`;
}
