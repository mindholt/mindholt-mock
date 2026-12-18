"use client";
/** Minimal MindHolt Swiss Architectural Dropzone (shown when canvas is cleared). */
import { useEffect, useState } from "react";
import { ACCEPT_ATTRIBUTE, ACCEPT_IMAGES } from "@/engine";
import {
  type PickedFile,
  filesFromDirectoryInput,
  readDirectoryHandle,
} from "@/engine/input/files";
import { isApple } from "@/lib/platform";
import { Icon, LogoMark } from "../icons";
import { isBatch } from "@/engine/batch/batch";
import { useStore } from "@/lib/store";
import { useApp, useScene, useUi } from "./context";
import { MODES } from "./modes";
import { useZh } from "./language";

function ModePicks({ narrow }: { narrow?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const picks = MODES.filter((m) => m.id !== "screenshot");
  const sub: Record<string, string> = {
    code: zh ? "添加语法高亮与窗口边框" : "Syntax-highlighted code frame",
    post: zh ? "制作社交动态与引语卡片" : "Editorial post & quote card",
    appstore: zh ? "批量制作 3–10 张商店截图" : "3–10 exact App Store slides",
  };
  return (
    <nav
      className={`mode-picks${narrow ? " narrow" : ""}`}
      aria-label={zh ? "创作模式" : "Studio modes"}
    >
      <span className="mp-label">{zh ? "模式" : "Modes"}</span>
      {picks.map((m) => (
        <button
          key={m.id}
          type="button"
          className="mode-pick"
          data-testid={`pick-${m.id}`}
          onClick={() => app.setMode(m.id)}
        >
          <span className="mp-icon">
            <Icon name={m.icon} size="sm" />
          </span>
          <span className="mp-txt">
            <b>
              {m.id === "code"
                ? zh
                  ? "代码图片"
                  : "Code image"
                : m.id === "post"
                  ? zh
                    ? "图文卡片"
                    : "Post card"
                  : zh
                    ? "应用商店"
                    : "App Store set"}
            </b>
            <small>{sub[m.id]}</small>
          </span>
        </button>
      ))}
    </nav>
  );
}

export const SAMPLES = [
  { id: "sample-dashboard-light", label: "Dashboard sample", pos: "left top" },
  { id: "sample-mobile-habits", label: "Mobile sample", pos: "center top" },
  { id: "sample-terminal-code", label: "Code sample", pos: "left top" },
] as const;

export function openFilePicker(onFile: (f: File) => void, accept = ACCEPT_IMAGES) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.onchange = () => {
    const f = input.files?.[0];
    if (f) onFile(f);
  };
  input.click();
}

export function openFilesPicker(onFiles: (f: File[]) => void, accept = ACCEPT_IMAGES) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = true;
  input.onchange = () => {
    const list = Array.from(input.files ?? []);
    if (list.length) onFiles(list);
  };
  input.click();
}

export function openFolderPicker(onFiles: (f: PickedFile[]) => void) {
  const w = window as unknown as {
    showDirectoryPicker?: (o: object) => Promise<Parameters<typeof readDirectoryHandle>[0]>;
  };
  if (typeof w.showDirectoryPicker === "function") {
    w.showDirectoryPicker({ id: "mindholt-mock-import", mode: "read" }).then(
      async (dir) => onFiles(await readDirectoryHandle(dir)),
      () => undefined,
    );
    return;
  }
  const input = document.createElement("input");
  input.type = "file";
  (input as HTMLInputElement & { webkitdirectory: boolean }).webkitdirectory = true;
  input.multiple = true;
  input.onchange = () => {
    const list = filesFromDirectoryInput(input.files ?? []);
    if (list.length) onFiles(list);
  };
  input.click();
}

export function canPickFolder(): boolean {
  if (typeof window === "undefined") return false;
  if (
    typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker ===
    "function"
  )
    return true;
  return "webkitdirectory" in document.createElement("input");
}

function useMod() {
  const [apple, setApple] = useState(true);
  useEffect(() => setApple(isApple()), []);
  return apple ? "⌘" : "Ctrl";
}

function SampleButtons({ order }: { order: readonly (typeof SAMPLES)[number][] }) {
  const zh = useZh();
  const names = {
    "sample-dashboard-light": "仪表盘示例",
    "sample-mobile-habits": "手机示例",
    "sample-terminal-code": "代码示例",
  };
  const app = useApp();
  return (
    <>
      {order.map((s) => (
        <button
          key={s.id}
          type="button"
          className="sample"
          aria-label={zh ? names[s.id] : s.label}
          title={zh ? names[s.id] : s.label}
          style={{
            backgroundImage: `url(/samples/thumbs/${s.id}.webp)`,
            backgroundPosition: s.pos,
          }}
          onClick={() => void app.loadSample(s.id)}
        />
      ))}
    </>
  );
}

export function EmptyState({ narrow }: { narrow?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const drag = useUi((s) => s.drag);
  const importing = useUi((s) => s.importing);
  const recents = useUi((s) => s.recents.length);
  const mod = useMod();
  const choose = () =>
    openFilesPicker((f) => void app.importFiles(f, { source: "file" }), ACCEPT_ATTRIBUTE);

  if (narrow)
    return (
      <div className="empty-wrap">
        <div className="m-empty" data-testid="empty-state">
          {importing && <span className="progress-shimmer" aria-hidden="true" />}
          <h2 className="m-title">MindHolt Mock</h2>
          <p>
            {zh ? "选择场景，或直接导入截图。" : "Choose a scene or start with your screenshot."}
          </p>
          <button type="button" className="btn btn-primary btn-block" onClick={choose}>
            <Icon name="image" /> {zh ? "选择截图" : "Choose screenshot"}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            style={{ marginTop: 8 }}
            onClick={() => void app.pasteFromClipboard()}
          >
            <Icon name="copy" /> {zh ? "从剪贴板粘贴" : "Paste from clipboard"}
          </button>
          <div className="samples">
            {zh ? "示例" : "Samples"} <SampleButtons order={[SAMPLES[1], SAMPLES[0], SAMPLES[2]]} />
          </div>
          {recents > 0 && (
            <button
              type="button"
              className="link"
              style={{ marginTop: 10 }}
              onClick={() => app.ui.set({ modal: "recents" })}
            >
              <Icon name="clock" size="xs" /> {zh ? "最近作品" : "Recent designs"}
            </button>
          )}
          <ModePicks narrow />
        </div>
      </div>
    );

  return (
    <div className="empty-wrap">
      <div className="empty-stack">
        <div className={`paste-card${drag ? " is-drag" : ""}`} data-testid="empty-state">
          {importing && <span className="progress-shimmer" aria-hidden="true" />}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <LogoMark className="mark" title="MindHolt Mock" />
          </div>
          <h1>{zh ? "拖入或粘贴截图" : "Drop or paste a screenshot"}</h1>
          <p className="lede">
            {zh
              ? "先用示例试试场景，再替换成你的截图。"
              : "Try a scene with a sample, then replace the screenshot."}
          </p>
          <div className="keys">
            <kbd className="kbd kbd-lg">{mod}</kbd>
            <kbd className="kbd kbd-lg">V</kbd>
            <span className="or">
              {zh ? "或拖入 PNG / JPEG / WebP / MP4" : "or drop PNG / JPEG / WebP / MP4 anywhere"}
            </span>
          </div>
          <div className="row">
            <button type="button" className="btn btn-primary btn-sm" onClick={choose}>
              <Icon name="upload" size="sm" /> {zh ? "选择文件" : "Choose file"}
            </button>
            <span className="try">{zh ? "示例" : "Samples"}</span>
            <SampleButtons order={SAMPLES} />
          </div>
          {recents > 0 && (
            <button
              type="button"
              className="link quiet"
              style={{ marginTop: 12 }}
              onClick={() => app.ui.set({ modal: "recents" })}
            >
              <Icon name="clock" size="xs" /> {zh ? "打开最近作品" : "Open recent design"}
            </button>
          )}
        </div>
        <ModePicks />
      </div>
    </div>
  );
}

export function DropVeil() {
  const zh = useZh();
  const app = useApp();
  const drag = useUi((s) => s.drag);
  const batch = useScene((s) => isBatch(s.doc));
  useScene((s) => s.scene);
  useStore(app.screens.ui, (s) => s.target);
  if (!drag) return null;
  const screens = drag === "ok" ? app.screens.dropMessage() : null;
  return (
    <div
      className={`drop-veil${drag === "bad" ? " bad" : ""}${app.screens.active() ? " screens" : ""}`}
      data-testid="drop-veil"
    >
      <div className="msg">
        <LogoMark className="mark" />
        {drag === "bad"
          ? zh
            ? "请选择 PNG、JPEG 或 WebP 图片"
            : "PNG, JPEG or WebP, please"
          : (screens ??
            (batch
              ? zh
                ? "松开以添加"
                : "Drop to add"
              : zh
                ? "松开以载入画布"
                : "Drop to load into canvas"))}
      </div>
    </div>
  );
}
