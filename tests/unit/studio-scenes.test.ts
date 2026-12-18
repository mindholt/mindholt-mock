import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyStylePatch, builtinAssetUrl, createScene } from "../../src/engine";
import { getStylePreset, STUDIO_PRESETS } from "../../src/engine/presets/styles";
import { templatePatch } from "../../src/components/editor/template-look";

describe("Mock scenes", () => {
  it("preserves device, tilt, padding and position when applying a look", () => {
    const oak = getStylePreset("studio-oak-tablet")!;
    const base = applyStylePatch(createScene(), oak.patch, oak.id);
    const paper = getStylePreset("paper")!;
    const next = applyStylePatch(base, templatePatch(paper.id, paper.patch, base), paper.id);
    expect(next.canvas).toEqual(base.canvas);
    expect(next.card.frame).toEqual(base.card.frame);
    expect(next.card.tilt).toEqual(base.card.tilt);
    expect(next.card.transform).toEqual(base.card.transform);
    expect(next.background.fill).toEqual(paper.patch.background?.fill);
  });
  it("has distinct identifiers and available local backdrops", () => {
    expect(new Set(STUDIO_PRESETS.map((p) => p.id)).size).toBe(STUDIO_PRESETS.length);
    for (const preset of STUDIO_PRESETS) {
      expect(getStylePreset(preset.id)).toBe(preset);
      const fill = preset.patch.background?.fill;
      if (fill?.kind !== "image") throw new Error(preset.id);
      expect(existsSync(`public${builtinAssetUrl(fill.assetId)}`)).toBe(true);
    }
  });
  it("retains the screenshot and canvas size when changing scenes", () => {
    const original = createScene({ content: { kind: "image", assetId: "demo" } });
    let scene = original;
    for (const preset of STUDIO_PRESETS) {
      scene = applyStylePatch(scene, preset.patch, preset.id);
      expect(scene.content).toEqual(original.content);
      expect(scene.canvas.size).toEqual(original.canvas.size);
      expect(scene.card.frame.id).toBe(preset.patch.card?.frame?.id);
    }
  });
});
