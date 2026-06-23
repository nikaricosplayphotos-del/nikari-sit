import type { CosplayAnnotationStroke } from "./types";

export const ANNOTATION_UNDO_LIMIT = 50;

export function cloneAnnotationSnapshot(strokes: CosplayAnnotationStroke[]) {
  return structuredClone(strokes);
}

export function pushAnnotationUndoSnapshot(
  stack: CosplayAnnotationStroke[][],
  snapshot: CosplayAnnotationStroke[]
) {
  stack.push(cloneAnnotationSnapshot(snapshot));
  if (stack.length > ANNOTATION_UNDO_LIMIT) {
    stack.shift();
  }
}

export function popAnnotationUndoSnapshot(stack: CosplayAnnotationStroke[][]) {
  return stack.pop() ?? null;
}
