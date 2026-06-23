import { describe, expect, it } from "vitest";
import { getProgressBreakdown } from "@/lib/cosplay/projectProgressModules";
import type { CosplayProjectBundle } from "@/lib/cosplay/types";

function emptyBundle(overrides: Partial<CosplayProjectBundle["project"]> = {}): CosplayProjectBundle {
  return {
    project: {
      id: "p1",
      cosplayer_slug: "test",
      name: "Test",
      character_name: "Char",
      source_media: "Anime",
      target_event: null,
      competition_date: null,
      description: null,
      project_type: "cosplay",
      project_objective: "casual",
      status: "iniciado",
      progress: 0,
      cover_image_url: null,
      created_at: "",
      updated_at: "",
      ...overrides
    },
    materials: [],
    fabrics: [],
    stlFiles: [],
    clothingOptions: [],
    referenceCategories: [],
    references: [],
    visualComparisons: [],
    notes: [],
    tasks: [],
    competition: null,
    finances: [],
    wigItems: [],
    makeupImages: []
  };
}

describe("getProgressBreakdown", () => {
  it("returns 0 for an empty project", () => {
    expect(getProgressBreakdown(emptyBundle()).total).toBe(0);
    expect(getProgressBreakdown(emptyBundle()).contributions).toHaveLength(0);
  });

  it("splits weight equally across active construction sections", () => {
    const bundle = emptyBundle();
    bundle.materials = [
      {
        id: "m1",
        project_id: "p1",
        category: "acessorios",
        name: "Argola",
        quantity: null,
        unit: null,
        value: null,
        purchased: true,
        notes: null,
        sort_order: 0,
        created_at: ""
      }
    ];
    bundle.wigItems = [
      {
        id: "w1",
        project_id: "p1",
        shop_name: "Loja A",
        value: 100,
        preview_image_url: null,
        purchased: false,
        sort_order: 0,
        created_at: ""
      },
      {
        id: "w2",
        project_id: "p1",
        shop_name: "Loja B",
        value: 50,
        preview_image_url: null,
        purchased: true,
        sort_order: 1,
        created_at: ""
      }
    ];

    const breakdown = getProgressBreakdown(bundle);

    expect(breakdown.contributions).toHaveLength(2);
    expect(breakdown.contributions.every((item) => item.weight === 50)).toBe(true);

    const materiais = breakdown.contributions.find((item) => item.id === "materiais");
    const peruca = breakdown.contributions.find((item) => item.id === "peruca");

    expect(materiais?.modulePercent).toBe(100);
    expect(peruca?.modulePercent).toBe(50);
    expect(breakdown.total).toBe(75);
  });

  it("counts STL finalizado and material purchased in materiais", () => {
    const bundle = emptyBundle();
    bundle.materials = [
      {
        id: "m1",
        project_id: "p1",
        category: "impressao_3d",
        name: "Resina",
        quantity: null,
        unit: null,
        value: null,
        purchased: false,
        notes: null,
        sort_order: 0,
        created_at: ""
      }
    ];
    bundle.stlFiles = [
      {
        id: "s1",
        project_id: "p1",
        name: "Espada",
        file_url: null,
        original_link: null,
        scale_used: null,
        printer_used: null,
        estimated_time: null,
        status: "finalizado",
        preview_image_url: null,
        file_value: null,
        purchased: false,
        sort_order: 0,
        created_at: ""
      }
    ];

    const breakdown = getProgressBreakdown(bundle);
    const materiais = breakdown.contributions.find((item) => item.id === "materiais");

    expect(materiais?.modulePercent).toBe(50);
    expect(materiais?.detail).toBe("1 de 2 concluídos");
  });
});
