import { applyStylePatch } from "../scene/patch";
import { setLayout, setScreenCount } from "../scene/slots";
import type { LayoutSpec, Scene } from "../scene/types";
import { completeStylePatch } from "./styles";

interface Composition {
  id: string;
  name: string;
  zh: string;
  layout: LayoutSpec;
  frame: "phone" | "browser" | "tablet" | "macos";
  colors: [string, string];
}

export const COMPOSITIONS: readonly Composition[] = [
  {
    id: "compare",
    name: "Compare",
    zh: "双屏对照",
    layout: { id: "side-by-side", count: 2, params: { spacing: 0.25, tilt: 0 } },
    frame: "phone",
    colors: ["#f3e9d8", "#dfb79b"],
  },
  {
    id: "launch",
    name: "Launch",
    zh: "新品发布",
    layout: { id: "hero", count: 3, params: { size: 0.52, spacing: 0.25, tilt: 0.32 } },
    frame: "phone",
    colors: ["#203a54", "#121820"],
  },
  {
    id: "tour",
    name: "Feature tour",
    zh: "功能演示",
    layout: { id: "cascade", count: 3, params: { step: 0.52, angle: -32 } },
    frame: "browser",
    colors: ["#cfe9e0", "#83a6b2"],
  },
  {
    id: "portfolio",
    name: "Overview",
    zh: "产品全景",
    layout: { id: "grid", count: 4, params: { gap: 0.27 } },
    frame: "tablet",
    colors: ["#f1f0ea", "#cfcec8"],
  },
  {
    id: "update",
    name: "Update",
    zh: "版本更新",
    layout: { id: "overlap", count: 2, params: { overlap: 0.49, angle: -35 } },
    frame: "macos",
    colors: ["#ffe2b7", "#df6847"],
  },
  {
    id: "collection",
    name: "Collection",
    zh: "系列展示",
    layout: { id: "fan", count: 5, params: { spread: 0.65 } },
    frame: "phone",
    colors: ["#e5dbfa", "#a496d0"],
  },
];

/** Existing screenshots, redactions, captions and the chosen output size stay intact. */
export function compose(scene: Scene, preset: Composition): Scene {
  if (scene.content.kind !== "image" || !scene.content.assetId || scene.content.clip) return scene;
  const arranged = setScreenCount(setLayout(scene, preset.layout.id), preset.layout.count);
  const patch = completeStylePatch({
    canvas: { padding: 88 },
    background: {
      fill: {
        kind: "linear",
        angle: 145,
        stops: preset.colors.map((color, offset) => ({ color, offset })),
      },
    },
    card: {
      frame: { id: preset.frame, theme: "auto" },
      shadow: { preset: "float", strength: 0.9, color: "#14171c" },
    },
  });
  const styled = applyStylePatch(arranged, patch);
  const { stylePresetId, ...meta } = styled.meta;
  void stylePresetId;
  return { ...styled, meta, layout: { ...preset.layout } };
}
