"use client";

import { useMemo } from "react";
import type { CosplayAnnotationStroke, CosplayComparisonImage } from "@/lib/cosplay/types";
import { annotationsForImage, mergeImageAnnotations } from "@/lib/cosplay/visualComparison";
import { ImageAnnotationCanvas, type AnnotationTool } from "../ImageAnnotationCanvas";
import { cosplayReferenceImageFrameClass, cosplayReferenceImagePanelClass } from "../cosplayUi";

type ComparisonImagePanelProps = {
  image: CosplayComparisonImage;
  index: number;
  images: CosplayComparisonImage[];
  annotations: CosplayAnnotationStroke[];
  annotationsVisible: boolean;
  tool: AnnotationTool;
  color: string;
  lineWidth: number;
  onAnnotationsChange: (annotations: CosplayAnnotationStroke[]) => void;
};

export function ComparisonImagePanel({
  image,
  index,
  images,
  annotations,
  annotationsVisible,
  tool,
  color,
  lineWidth,
  onAnnotationsChange
}: ComparisonImagePanelProps) {
  const canvasAnnotations = useMemo(
    () => annotationsForImage(annotations, image.id, images),
    [annotations, image.id, images]
  );

  function updateImageAnnotations(next: CosplayAnnotationStroke[]) {
    onAnnotationsChange(mergeImageAnnotations(annotations, image.id, images, next));
  }

  return (
    <div
      className={`${cosplayReferenceImagePanelClass} flex min-h-0 flex-col overflow-hidden rounded-lg border border-foreground/8 bg-[var(--photo-mat)]`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-foreground/8 px-3 py-2">
        <p className="truncate text-xs font-medium text-foreground/80">{image.label ?? `Imagem ${index + 1}`}</p>
        <span className="shrink-0 text-[10px] text-foreground/35">
          {annotationsVisible ? "Com anotações" : "Original"}
        </span>
      </div>

      <div className={`${cosplayReferenceImageFrameClass} relative`}>
        <ImageAnnotationCanvas
          embedded
          hideToolbar
          interactive
          imageUrl={image.url}
          annotations={annotationsVisible ? canvasAnnotations : []}
          showAnnotations={annotationsVisible}
          tool={tool}
          color={color}
          lineWidth={lineWidth}
          onChange={updateImageAnnotations}
        />
      </div>
    </div>
  );
}
