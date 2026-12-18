import { unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { createScene } from "../../src/engine";
import { STUDIO_PRESETS } from "../../src/engine/presets/styles";
import { exportSceneBatch } from "../../src/components/editor/scene-batch";

function setup() {
  const seen: string[] = [];
  const scene = createScene({ content: { kind: "image", assetId: "source" } });
  const app = {
    scene,
    ui: { get: () => ({ exportSettings: {} }) },
    ensureSceneAssets: async (s: typeof scene) => {
      expect(s.content).toEqual(scene.content);
      seen.push(s.meta.stylePresetId!);
    },
    exportPlan: () => ({}),
    runPlan: async () => ({ mime: "image/png", blob: new Blob([seen.at(-1)!]) }),
  } as unknown as Parameters<typeof exportSceneBatch>[0];
  return { app, seen };
}

describe("scene ZIP export", () => {
  it("preserves the live scene and numbers filenames even for identical names", async () => {
    const { app, seen } = setup();
    const choice = STUDIO_PRESETS.slice(0, 2).map((s) => ({ ...s, name: "../demo" }));
    const progress: number[] = [];
    const zip = await exportSceneBatch(app, choice, new AbortController().signal, (n) =>
      progress.push(n),
    );
    const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(files)).toEqual(["01-demo.png", "02-demo.png"]);
    expect(seen).toEqual(choice.map((p) => p.id));
    expect(Object.values(files).map((f) => new TextDecoder().decode(f))).toEqual(seen);
    expect(progress).toEqual([1, 2]);
    expect(app.scene.meta.stylePresetId).toBeUndefined();
  });
  it("stops before the next item after cancellation", async () => {
    const { app, seen } = setup();
    const controller = new AbortController();
    await expect(
      exportSceneBatch(app, STUDIO_PRESETS, controller.signal, () => controller.abort()),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(seen).toHaveLength(1);
  });
  it("never downloads a partially rendered archive on a missing asset", async () => {
    const { app } = setup();
    app.ensureSceneAssets = async () => {
      throw new Error("Missing scene asset");
    };
    await expect(
      exportSceneBatch(app, STUDIO_PRESETS, new AbortController().signal, () => {}),
    ).rejects.toThrow("Missing scene asset");
  });
});
