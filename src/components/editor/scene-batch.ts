import { applyStylePatch, sanitizeFilename, type StylePatch } from "@/engine";
import type { EditorApp } from "./app";

export type BatchStyle = { id: string; name: string; patch: StylePatch };

/** Render independent copies in sequence so a large set never allocates all canvases at once. */
export async function exportSceneBatch(
  app: Pick<EditorApp, "scene" | "ui" | "ensureSceneAssets" | "exportPlan" | "runPlan">,
  styles: readonly BatchStyle[],
  signal: AbortSignal,
  onProgress: (done: number) => void,
): Promise<Blob> {
  if (!styles.length) throw new Error("Select at least one template");
  const base = app.scene;
  const settings = app.ui.get().exportSettings;
  const { ZipStream } = await import("@/engine/batch/zip");
  const zip = new ZipStream();
  try {
    for (const [i, style] of styles.entries()) {
      signal.throwIfAborted();
      const scene = applyStylePatch(base, style.patch, style.id);
      await app.ensureSceneAssets(scene);
      signal.throwIfAborted();
      const plan = app.exportPlan(settings, {}, scene);
      const result = await app.runPlan(plan, settings, {}, scene);
      signal.throwIfAborted();
      const ext =
        result.mime === "image/jpeg" ? "jpg" : result.mime === "image/webp" ? "webp" : "png";
      const stem = sanitizeFilename(style.name) || "scene";
      zip.add(
        `${String(i + 1).padStart(2, "0")}-${stem}.${ext}`,
        new Uint8Array(await result.blob.arrayBuffer()),
      );
      onProgress(i + 1);
    }
    signal.throwIfAborted();
    return await zip.finish();
  } catch (error) {
    zip.abort();
    throw error;
  }
}
