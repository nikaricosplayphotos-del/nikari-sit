import { describe, expect, it } from "vitest";
import {
  ANNOTATION_UNDO_LIMIT,
  popAnnotationUndoSnapshot,
  pushAnnotationUndoSnapshot
} from "./annotationHistory";
import type { CosplayAnnotationStroke } from "./types";

function stroke(id: string): CosplayAnnotationStroke {
  return { id, tool: "freehand", color: "#ff0000", points: [0, 0, 1, 1] };
}

describe("annotationHistory", () => {
  it("pushes and pops snapshots", () => {
    const stack: CosplayAnnotationStroke[][] = [];
    const first = [stroke("a")];
    const second = [stroke("a"), stroke("b")];

    pushAnnotationUndoSnapshot(stack, first);
    pushAnnotationUndoSnapshot(stack, second);

    expect(popAnnotationUndoSnapshot(stack)).toEqual(second);
    expect(popAnnotationUndoSnapshot(stack)).toEqual(first);
    expect(popAnnotationUndoSnapshot(stack)).toBeNull();
  });

  it("limits stack size", () => {
    const stack: CosplayAnnotationStroke[][] = [];

    for (let index = 0; index < ANNOTATION_UNDO_LIMIT + 5; index += 1) {
      pushAnnotationUndoSnapshot(stack, [stroke(String(index))]);
    }

    expect(stack).toHaveLength(ANNOTATION_UNDO_LIMIT);
    expect(stack[0]).toEqual([stroke("5")]);
  });
});
