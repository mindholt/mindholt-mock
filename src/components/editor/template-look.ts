import { getStylePreset, type Scene, type StylePatch } from "@/engine";

/** A look recolours a composition, it does not recompose it. */
export function templatePatch(
  id: string,
  patch: StylePatch,
  base: Pick<Scene, "canvas" | "card">,
): StylePatch {
  if (getStylePreset(id)?.patch.card?.frame?.id !== "none") return patch;
  const { padding, anchor, bleed, fit } = base.canvas;
  return {
    canvas: { padding, anchor, bleed, fit },
    background: patch.background,
    card: { ...base.card, shadow: patch.card?.shadow ?? base.card.shadow },
  };
}
