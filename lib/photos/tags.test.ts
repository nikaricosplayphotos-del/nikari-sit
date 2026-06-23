import { describe, expect, it } from "vitest";
import { dedupeTags, filterTagSuggestions, formatVisibleTag, parseTagsInput } from "@/lib/photos/tags";

describe("formatVisibleTag", () => {
  it("capitalizes first letter in pt-BR", () => {
    expect(formatVisibleTag("lol")).toBe("Lol");
    expect(formatVisibleTag("ccxp-2025")).toBe("Ccxp-2025");
  });

  it("preserves internal filename tags", () => {
    expect(formatVisibleTag("_fn:IMG_0001.jpg")).toBe("_fn:IMG_0001.jpg");
  });
});

describe("dedupeTags", () => {
  it("dedupes case-insensitively", () => {
    expect(dedupeTags(["Lol", "lol", "LOL"])).toEqual(["Lol"]);
  });
});

describe("parseTagsInput", () => {
  it("parses comma-separated tags", () => {
    expect(parseTagsInput("ahri, league")).toEqual(["Ahri", "League"]);
  });
});

describe("filterTagSuggestions", () => {
  it("prioritizes prefix matches over substring matches", () => {
    expect(filterTagSuggestions(["Xilonen", "Neeko", "Nemesis"], "ne")).toEqual(["Neeko", "Nemesis", "Xilonen"]);
  });
});
