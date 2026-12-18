import { describe, expect, it } from "vitest";
import {
  createScene,
  emptySlots,
  shownScreens,
  SET_STYLES,
  setLayout,
  APPSTORE_SIZES,
} from "../../src/engine";
import { COMPOSITIONS, compose } from "../../src/engine/presets/compositions";
import { setStylePatch } from "../../src/engine/appstore/set";

describe("Product compositions", () => {
  it("does not lose frames or overwrite content when moving through layouts", () => {
    const original = createScene({
      content: { kind: "image", assetId: "hero" },
      slots: ["second", "third", "fourth", "fifth"].map((assetId) => ({ assetId })),
    });
    let scene = original;
    for (const preset of COMPOSITIONS) {
      scene = compose(scene, preset);
      expect(scene.content).toEqual(original.content);
      expect(scene.slots).toEqual(original.slots);
      expect(scene.canvas.size).toEqual(original.canvas.size);
      expect(shownScreens(scene)).toBe(preset.layout.count);
      expect(scene.card.frame.id).toBe(preset.frame);
      expect(emptySlots(scene)).toEqual([]);
    }
    expect(setLayout(scene, "single").slots).toEqual(original.slots);
  });
  it("leaves real empty slots for users to fill", () => {
    const scene = createScene({ content: { kind: "image", assetId: "hero" } });
    for (const preset of COMPOSITIONS) {
      expect(emptySlots(compose(scene, preset))).toHaveLength(preset.layout.count - 1);
    }
  });
  it("matches every store design to the selected device family", () => {
    for (const size of APPSTORE_SIZES) {
      for (const style of SET_STYLES) {
        expect(setStylePatch(style, size.id).card?.frame?.id).toBe(
          size.id.includes("ipad") ? "tablet" : "phone",
        );
        expect(style.patch.card?.frame?.id).toBe("phone");
      }
    }
  });
});
