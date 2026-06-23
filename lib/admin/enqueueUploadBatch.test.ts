import { describe, expect, it } from "vitest";
import { enqueueUploadBatch } from "@/lib/admin/enqueueUploadBatch";

describe("enqueueUploadBatch", () => {
  it("rejects duplicate filenames in the same album batch", () => {
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });
    const first = enqueueUploadBatch({
      currentQueue: [],
      files: [file],
      albumName: "Evento",
      eventId: "event-1",
      formatFileSize: () => "1 KB"
    });

    const second = enqueueUploadBatch({
      currentQueue: first.queue,
      files: [file],
      albumName: "Evento",
      eventId: "event-1",
      formatFileSize: () => "1 KB"
    });

    expect(second.duplicateErrors).toHaveLength(1);
    expect(second.queue).toHaveLength(first.queue.length);
  });

  it("passes group photo flag to queue items", () => {
    const file = new File(["x"], "grupo.jpg", { type: "image/jpeg" });
    const result = enqueueUploadBatch({
      currentQueue: [],
      files: [file],
      albumName: "Vitrine",
      isGroupPhoto: true,
      formatFileSize: () => "1 KB"
    });

    expect(result.queue[0]?.isGroupPhoto).toBe(true);
  });
});
