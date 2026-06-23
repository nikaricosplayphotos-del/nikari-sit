import type {
  CosplayAnnotationStroke,
  CosplayComparisonImage,
  CosplayReference,
  CosplayVisualComparison,
  VisualStudyLayoutMode
} from "@/lib/cosplay/types";
import { annotationsForImage } from "@/lib/cosplay/visualComparison";
import { getReferencePreviewSrc } from "@/lib/cosplay/referenceCategories";

export const VISUAL_STUDY_MAX_REFERENCES = 6;
export const VISUAL_STUDY_RECOMMENDED = 2;

export const VISUAL_STUDY_LAYOUTS: { id: VisualStudyLayoutMode; label: string; hint: string }[] = [
  { id: "side-by-side", label: "Lado a lado", hint: "Referência vs seu trabalho" },
  { id: "grid", label: "Grade", hint: "Roupa, peruca, props…" },
  { id: "vertical", label: "Vertical", hint: "Comparações longas" },
  { id: "single", label: "Única", hint: "Estudo detalhado" }
];

export const PIN_COLORS = [
  { id: "red", value: "#ef4444", label: "Vermelho" },
  { id: "blue", value: "#3b82f6", label: "Azul" },
  { id: "green", value: "#22c55e", label: "Verde" },
  { id: "yellow", value: "#eab308", label: "Amarelo" }
] as const;

export const DEFAULT_PIN_COLOR = PIN_COLORS[0].value;

const CIRCLED_NUMBERS = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";

export function formatPinNumber(value: number) {
  if (value >= 1 && value <= CIRCLED_NUMBERS.length) {
    return CIRCLED_NUMBERS[value - 1];
  }
  return `(${value})`;
}

export function nextPinNumber(annotations: CosplayAnnotationStroke[], imageId: string) {
  const pins = annotations.filter(
    (stroke) =>
      stroke.tool === "pin" && (!stroke.imageId || stroke.imageId === imageId)
  );
  const max = pins.reduce((acc, stroke) => Math.max(acc, stroke.pinNumber ?? 0), 0);
  return max + 1;
}

export function referencesToStudyImages(references: CosplayReference[]): CosplayComparisonImage[] {
  return references.flatMap((reference, index) => {
    const url = getReferencePreviewSrc(reference);
    if (!url) return [];
    return [
      {
        id: reference.id,
        url,
        label: reference.comment?.trim() || reference.title?.trim() || `Referência ${index + 1}`
      }
    ];
  });
}

export function studyWarning(count: number): { level: "tip" | "warn" | null; message: string | null } {
  if (count <= VISUAL_STUDY_RECOMMENDED) {
    return { level: null, message: null };
  }
  if (count > VISUAL_STUDY_MAX_REFERENCES) {
    return {
      level: "warn",
      message: "Limite de 6 referências simultâneas. Remova algumas para continuar."
    };
  }
  if (count > VISUAL_STUDY_RECOMMENDED) {
    return {
      level: count >= 4 ? "warn" : "tip",
      message:
        count >= 4
          ? "Muitas referências abertas reduzem a área útil para desenho e inspeção."
          : "Para anotações detalhadas recomendamos até 2 referências simultâneas."
    };
  }
  return { level: null, message: null };
}

export function layoutGridClass(mode: VisualStudyLayoutMode, count: number) {
  switch (mode) {
    case "single":
      return "grid min-h-0 w-full flex-1 grid-cols-1 place-items-center content-stretch gap-3";
    case "side-by-side":
      return `grid min-h-0 auto-rows-min content-start items-start gap-3 ${
        count <= 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"
      }`;
    case "vertical":
      return "flex min-h-0 flex-col gap-3 overflow-y-auto";
    case "grid":
    default:
      if (count <= 1) {
        return "grid min-h-0 grid-cols-1 content-stretch items-stretch gap-3";
      }
      if (count === 2) {
        return "grid min-h-0 auto-rows-min grid-cols-1 content-start items-start gap-3 md:grid-cols-2";
      }
      if (count <= 4) {
        return "grid min-h-0 auto-rows-min grid-cols-1 content-start items-start gap-3 sm:grid-cols-2";
      }
      return "grid min-h-0 auto-rows-min grid-cols-1 content-start items-start gap-3 sm:grid-cols-2 lg:grid-cols-3";
  }
}

export function layoutPanelFrameClass(mode: VisualStudyLayoutMode, count: number) {
  if (mode === "single") {
    return "h-[min(calc(100dvh-11rem),720px)] w-full min-h-[16rem] max-w-5xl";
  }
  if (mode === "vertical") {
    return "mx-auto aspect-[3/4] w-full max-w-3xl max-h-[min(70vh,calc(100vh-9rem))]";
  }
  if (mode === "side-by-side" && count >= 2) {
    return "aspect-[3/4] w-full max-h-[calc(100vh-9rem)] min-h-0";
  }
  if (count >= 5) {
    return "aspect-[3/4] w-full max-h-[calc((100vh-10rem)/2)] min-h-0";
  }
  if (count >= 3) {
    return "aspect-[3/4] w-full max-h-[calc((100vh-10rem)/2)] min-h-0";
  }
  return "aspect-[3/4] w-full min-h-[14rem] max-h-[calc(100vh-10rem)]";
}

export function groupStudyPinsByImage(
  annotations: CosplayAnnotationStroke[],
  images: CosplayComparisonImage[]
) {
  return images.map((image, imageIndex) => {
    const pins = annotationsForImage(annotations, image.id, images)
      .filter((stroke) => stroke.tool === "pin")
      .sort((a, b) => (a.pinNumber ?? 0) - (b.pinNumber ?? 0));

    return {
      image,
      imageIndex,
      imageLabel: image.label?.trim() || `Referência ${imageIndex + 1}`,
      pins
    };
  });
}

export function listStudyPins(
  annotations: CosplayAnnotationStroke[],
  images: CosplayComparisonImage[]
) {
  return groupStudyPinsByImage(annotations, images).flatMap((group) =>
    group.pins.map((stroke) => ({
      stroke,
      image: group.image,
      imageIndex: group.imageIndex,
      imageLabel: group.imageLabel
    }))
  );
}

export function studiesForReference(studies: CosplayVisualComparison[], referenceId: string) {
  return studies.filter((study) => {
    const settings = study.settings as { referenceIds?: string[] } | null | undefined;
    if (settings?.referenceIds?.includes(referenceId)) return true;
    return getComparisonImagesFromStudy(study).some((image) => image.id === referenceId);
  });
}

export function getComparisonImagesFromStudy(study: CosplayVisualComparison) {
  if (study.images?.length) return study.images;
  const legacy: CosplayComparisonImage[] = [];
  if (study.original_image_url) {
    legacy.push({ id: "original", url: study.original_image_url, label: "Original" });
  }
  if (study.comparison_image_url) {
    legacy.push({ id: "comparison", url: study.comparison_image_url, label: "Comparação" });
  }
  return legacy;
}
