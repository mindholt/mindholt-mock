"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ACCEPT_IMAGES, validateImageBytes } from "@/engine/input/input";
import { MAX_INPUT_PIXELS } from "@/engine/input/import";
import { composite, type Settings } from "./handheld-render";
import { useApp, useUi } from "./context";
import { useZh } from "./language";
import { Toasts } from "./Toasts";
import styles from "./Handheld.module.css";

export const HandheldContext = createContext<{
  handheld: boolean;
  enterHandheld: () => void;
  exitHandheld: () => void;
} | null>(null);

export function useHandheldMode() {
  const mode = useContext(HandheldContext);
  if (!mode) throw new Error("Handheld outside <Editor>");
  return mode;
}

export function Handheld() {
  const zh = useZh();
  const { handheld, enterHandheld } = useHandheldMode();
  const busy = useUi((s) => s.importing || s.exportBusy);
  return (
    <div className="scene-item">
      <button
        type="button"
        disabled={busy}
        className={styles.entry}
        data-testid="handheld-open"
        aria-pressed={handheld}
        onClick={enterHandheld}
      >
        <span className={`scene-art ${styles.art}`} />
        <span className="scene-name">{zh ? "手持样机" : "Handheld"}</span>
      </button>
    </div>
  );
}

async function image(source: string | Blob) {
  const asset = new Image();
  if (typeof source !== "string") {
    const mime = validateImageBytes(new Uint8Array(await source.slice(0, 32).arrayBuffer()));
    source = source.slice(0, source.size, mime);
  }
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  try {
    asset.src = url;
    await asset.decode();
    if (asset.naturalWidth * asset.naturalHeight > MAX_INPUT_PIXELS)
      throw new Error("Image too large");
    return asset;
  } finally {
    if (typeof source !== "string") URL.revokeObjectURL(url);
  }
}

export function HandheldWorkspace() {
  const app = useApp();
  const zh = useZh();
  const { exitHandheld } = useHandheldMode();
  const canvas = useRef<HTMLCanvasElement>(null);
  const download = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [source, setSource] = useState<Blob | string>(() => {
    const c = app.scene.content;
    // Never recover the raw pixels underneath annotations, redactions or crops.
    if (c.kind === "image" && c.assetId && !c.crop && !c.clip && !app.scene.annotations.length) {
      const blob = app.library.entry(c.assetId)?.blob;
      if (blob?.type.startsWith("image/")) return blob;
    }
    return "/samples/sample-mobile-habits.webp";
  });
  const [ready, setReady] = useState<Settings>();
  const [loaded, setLoaded] = useState<{ photo: HTMLImageElement; screen: HTMLImageElement }>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    lock: false,
    status: true,
    fit: "auto",
    composition: "auto",
    time: "09:41",
    date: "MONDAY · 12 MAY",
    color: "#ffffff",
  });
  const label = zh ? "手持样机" : "Handheld";

  function replace(file: File) {
    if (file === source || busy) return;
    setLoaded(undefined);
    setReady(undefined);
    setError(false);
    setSource(file);
  }
  useEffect(() => {
    back.current?.focus();
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) exitHandheld();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        download.current?.click();
      }
    }
    function over(e: DragEvent) {
      e.preventDefault();
    }
    function drop(e: DragEvent) {
      e.preventDefault();
      const file = e.dataTransfer?.files[0];
      if (file) replace(file);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  });
  useEffect(() => {
    let active = true;
    Promise.all([image("/studio/hand-desk.webp"), image(source)]).then(
      ([photo, screen]) => {
        if (active) setLoaded({ photo, screen });
      },
      (cause) => {
        if (active) {
          console.error(cause);
          setError(true);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [source]);
  useEffect(() => {
    if (!loaded) return;
    const id = requestAnimationFrame(() => {
      if (!canvas.current) return;
      try {
        composite(canvas.current, loaded.photo, loaded.screen, settings);
        setReady(settings);
        setError(false);
      } catch (cause) {
        console.error(cause);
        setError(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [loaded, settings]);
  const canExport = !!loaded && ready === settings && !error && !busy;
  async function finish(apply: boolean) {
    if (!canvas.current || !canExport) return;
    if (
      apply &&
      !window.confirm(
        zh
          ? "将合成图作为新素材替换编辑器中的截图？"
          : "Replace the editor screenshot with this composite?",
      )
    )
      return;
    setBusy(true);
    try {
      const target = canvas.current;
      const blob = await new Promise<Blob | null>((resolve) => target.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("PNG encoding failed");
      const name = "mindholt-mock-handheld.png";
      if (target !== canvas.current) return;
      if (!apply) app.downloadFile(blob, name);
      else if (
        await app.loadBlob(new File([blob], name, { type: blob.type }), { source: "handheld" })
      )
        exitHandheld();
    } catch (cause) {
      console.error(cause);
      app.toast({ kind: "error", title: zh ? "无法生成 PNG" : "PNG export failed" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className={styles.bar}>
        <button
          ref={back}
          type="button"
          className="btn btn-secondary"
          disabled={busy}
          onClick={exitHandheld}
        >
          ← {zh ? "返回编辑器" : "Back to editor"}
        </button>
        <strong>{label}</strong>
        <button
          ref={download}
          className="btn btn-primary"
          type="button"
          data-testid="handheld-export"
          disabled={!canExport}
          onClick={() => void finish(false)}
        >
          {zh ? "下载 PNG" : "Download PNG"}
        </button>
      </header>
      <main className={`stage ${styles.preview}`}>
        <Toasts />
        <canvas aria-label={label} ref={canvas} hidden={!ready || error} />
        {(!ready || error) && (
          <span role="status">
            {error
              ? zh
                ? "无法载入，请更换 PNG、JPEG 或 WebP 图片。"
                : "Try another PNG, JPEG or WebP image."
              : zh
                ? "正在载入…"
                : "Loading…"}
          </span>
        )}
      </main>
      <aside className={styles.controls} aria-label={label}>
        <fieldset disabled={busy}>
          <h2>{label}</h2>
          {typeof source === "string" && (
            <p role="status">
              {app.ui.get().hasContent
                ? zh
                  ? "为保护已编辑的内容，当前使用示例图。请先导出处理后的图片，再选择该图片。"
                  : "Showing a sample to protect your edits. Export the edited image first, then choose it here."
                : zh
                  ? "示例截图 · 可替换为自己的图片"
                  : "Sample screenshot · Choose your own image below."}
            </p>
          )}
          <label>
            {zh ? "屏幕图片" : "Screen image"}
            <input
              type="file"
              accept={ACCEPT_IMAGES}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) replace(file);
                e.target.value = "";
              }}
            />
          </label>
          <label>
            {zh ? "构图" : "Composition"}
            <select
              value={settings.composition}
              onChange={(e) =>
                setSettings({ ...settings, composition: e.target.value as Settings["composition"] })
              }
            >
              <option value="auto">{zh ? "跟随图片横竖方向" : "Match orientation"}</option>
              <option value="portrait">{zh ? "竖版特写" : "Portrait"}</option>
              <option value="wide">{zh ? "横版桌面" : "Wide desk"}</option>
            </select>
          </label>
          <label>
            {zh ? "屏幕适配" : "Screen fit"}
            <select
              value={settings.fit}
              onChange={(e) => setSettings({ ...settings, fit: e.target.value as Settings["fit"] })}
            >
              <option value="auto">{zh ? "自动适配" : "Auto"}</option>
              <option value="contain">{zh ? "完整显示" : "Fit entire image"}</option>
              <option value="cover">{zh ? "裁切铺满" : "Crop to fill"}</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.lock}
              onChange={(e) => setSettings({ ...settings, lock: e.target.checked })}
            />
            {zh ? "锁屏模式" : "Lock screen"}
          </label>
          {settings.lock && (
            <>
              <label>
                {zh ? "时间" : "Time"}
                <input
                  type="time"
                  value={settings.time}
                  onChange={(e) => setSettings({ ...settings, time: e.target.value })}
                />
              </label>
              <label>
                {zh ? "日期文案" : "Date label"}
                <input
                  type="text"
                  maxLength={36}
                  value={settings.date}
                  onChange={(e) => setSettings({ ...settings, date: e.target.value })}
                />
              </label>
              <label>
                {zh ? "文字颜色" : "Text color"}
                <input
                  type="color"
                  value={settings.color}
                  onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={settings.status}
                  onChange={(e) => setSettings({ ...settings, status: e.target.checked })}
                />
                {zh ? "显示状态栏" : "Show status bar"}
              </label>
            </>
          )}
          <p>
            {zh
              ? "导入画布将把合成图作为新素材，沿用画布样式。"
              : "Use the composite as a new image with the current canvas styling."}
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void finish(true)}
            disabled={!canExport}
          >
            {zh ? "导入画布" : "Use in canvas"}
          </button>
        </fieldset>
      </aside>
    </>
  );
}
