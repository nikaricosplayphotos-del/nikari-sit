import type { CosplayAnnotationStroke, CosplayComparisonImage, CosplayVisualComparison } from "@/lib/cosplay/types";

/** Metadado serializado em annotations quando a coluna images não existe no banco. */
export const COMPARISON_IMAGES_META_ID = "__comparison_images__";

export function normalizeAnnotationStrokes(strokes: CosplayAnnotationStroke[]) {
  return strokes.map((stroke) => ({
    ...stroke,
    points: Array.isArray(stroke.points)
      ? stroke.points.map((value) => Number(value)).filter((value) => Number.isFinite(value))
      : []
  }));
}

export function isDrawableAnnotation(stroke: CosplayAnnotationStroke) {
  return stroke.id !== COMPARISON_IMAGES_META_ID;
}

export function getDrawableAnnotations(annotations: CosplayAnnotationStroke[]) {
  return annotations.filter(isDrawableAnnotation);
}

function parseStoredImages(note: string | undefined) {
  if (!note) return null;

  try {
    const parsed = JSON.parse(note) as CosplayComparisonImage[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    return null;
  }

  return null;
}

export function getComparisonImages(item: CosplayVisualComparison): CosplayComparisonImage[] {
  const fromMeta = parseStoredImages(
    item.annotations?.find((stroke) => stroke.id === COMPARISON_IMAGES_META_ID)?.note
  );
  if (fromMeta) return fromMeta;

  if (item.images?.length) {
    return item.images;
  }

  const legacy: CosplayComparisonImage[] = [];

  if (item.original_image_url) {
    legacy.push({ id: "original", url: item.original_image_url, label: "Referência original" });
  }

  if (item.comparison_image_url) {
    legacy.push({ id: "comparison", url: item.comparison_image_url, label: "Versão comparada" });
  }

  return legacy;
}

export function packComparisonStorage(
  images: CosplayComparisonImage[],
  annotations: CosplayAnnotationStroke[]
): CosplayAnnotationStroke[] {
  const drawable = getDrawableAnnotations(annotations);

  if (images.length === 0) return drawable;

  return [
    ...drawable,
    {
      id: COMPARISON_IMAGES_META_ID,
      tool: "text",
      color: "#000000",
      points: [0, 0],
      text: "__meta__",
      note: JSON.stringify(images)
    }
  ];
}

export function strokeBelongsToImage(
  stroke: CosplayAnnotationStroke,
  imageId: string,
  images: CosplayComparisonImage[]
) {
  if (!isDrawableAnnotation(stroke)) return false;
  if (stroke.imageId === imageId) return true;

  const legacySide = stroke.side;
  if (!legacySide) return false;
  if (legacySide === imageId) return true;

  if (legacySide === "original" && images[0]?.id === imageId) return true;
  if (legacySide === "comparison" && images[1]?.id === imageId) return true;

  return false;
}

export function annotationsForImage(
  annotations: CosplayAnnotationStroke[],
  imageId: string,
  images: CosplayComparisonImage[]
) {
  return getDrawableAnnotations(annotations).filter((stroke) => strokeBelongsToImage(stroke, imageId, images));
}

export function isAnnotationMarkupStroke(stroke: CosplayAnnotationStroke) {
  return stroke.tool === "text" || stroke.tool === "pin";
}

export function filterVisibleStrokes(
  strokes: CosplayAnnotationStroke[],
  options: { drawingsVisible?: boolean; annotationsVisible?: boolean }
) {
  const showDrawings = options.drawingsVisible !== false;
  const showAnnotations = options.annotationsVisible !== false;

  return strokes.filter((stroke) =>
    isAnnotationMarkupStroke(stroke) ? showAnnotations : showDrawings
  );
}

export function mergeImageAnnotations(
  all: CosplayAnnotationStroke[],
  imageId: string,
  images: CosplayComparisonImage[],
  imageAnnotations: CosplayAnnotationStroke[]
) {
  const meta = all.find((stroke) => stroke.id === COMPARISON_IMAGES_META_ID);
  const other = getDrawableAnnotations(all).filter((stroke) => !strokeBelongsToImage(stroke, imageId, images));
  const tagged = imageAnnotations.map(({ layerId: _layerId, side: _side, ...stroke }) => ({
    ...stroke,
    imageId
  }));
  const merged = [...other, ...tagged];
  return meta ? [...merged, meta] : merged;
}

export function normalizeComparisonAnnotations(
  annotations: CosplayAnnotationStroke[],
  images: CosplayComparisonImage[]
) {
  return getDrawableAnnotations(annotations).map((stroke) => {
    if (stroke.imageId) return stroke;

    if (stroke.side === "original" && images[0]) {
      return { ...stroke, imageId: images[0].id };
    }

    if (stroke.side === "comparison" && images[1]) {
      return { ...stroke, imageId: images[1].id };
    }

    return stroke;
  });
}

export function comparisonPayloadFromImages(images: CosplayComparisonImage[]) {
  return {
    original_image_url: images[0]?.url ?? null,
    comparison_image_url: images[1]?.url ?? null
  };
}
