export class DuplicateAlbumPhotoError extends Error {
  constructor(public readonly fileName: string) {
    super(`Foto duplicada no álbum: "${fileName}" já foi enviada neste álbum.`);
    this.name = "DuplicateAlbumPhotoError";
  }
}

export function isDuplicateAlbumPhotoError(error: unknown): error is DuplicateAlbumPhotoError | (Error & { message: string }) {
  if (error instanceof DuplicateAlbumPhotoError) {
    return true;
  }

  if (error instanceof Error) {
    return error.message.includes("Foto duplicada no álbum");
  }

  return false;
}

export function getUploadErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Falha ao enviar para o B2.";
}
