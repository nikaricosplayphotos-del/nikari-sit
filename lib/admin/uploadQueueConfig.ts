export const MAX_ACTIVE_UPLOADS = 3;
export const MAX_FAST_UPLOADS = 1;
export const MAX_SLOW_UPLOADS = 2;

export type UploadTier = "acelerado" | "lento";

export const FAST_VISUAL_UPLOAD_DURATION_MS = 2500;
export const SLOW_VISUAL_UPLOAD_DURATION_MS = 12000;
export const PROGRESS_TICK_MS = 500;

/** ~180 KB/s — deixa a faixa lenta usar banda sem competir com a acelerada. */
export const SLOW_UPLOAD_BYTES_PER_SECOND = 180_000;
export const UPLOAD_STREAM_CHUNK_SIZE = 64 * 1024;
