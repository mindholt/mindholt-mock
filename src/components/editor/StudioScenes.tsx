"use client";

import { useState, useSyncExternalStore } from "react";
import { useZh, sceneName } from "./language";
import { Handheld, useHandheldMode } from "./Handheld";
import { SceneBatch } from "./SceneBatch";
import { SendToImage } from "./ImageBridge";
import { STYLE_PRESETS, STUDIO_PRESETS } from "@/engine/presets/styles";
import { useApp, useScene, useUi } from "./context";
import { StyleThumb } from "./StyleThumb";
import { openFilePicker } from "./EmptyState";

const groups = {
  recommended: ["Top", "推荐"],
  device: ["Devices", "样机"],
  style: ["Looks", "氛围"],
  mine: ["Mine", "我的"],
  saved: ["Saved", "收藏"],
};
const savedKey = "mindholt-mock-scenes";
const subscribers = new Set<() => void>();
const subscribe = (fn: () => void) => {
  subscribers.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    subscribers.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
function readSaved() {
  try {
    return localStorage.getItem(savedKey) ?? "";
  } catch {
    return "";
  }
}

export function StudioScenes({ compact = false }: { compact?: boolean }) {
  const app = useApp();
  const { handheld, exitHandheld } = useHandheldMode();
  const zh = useZh();
  const saved = new Set(
    useSyncExternalStore(subscribe, readSaved, () => "")
      .split(",")
      .filter(Boolean),
  );
  function toggle(id: string) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try {
      localStorage.setItem(savedKey, [...saved].join(","));
      subscribers.forEach((fn) => fn());
    } catch {
      app.toast({
        kind: "error",
        title: zh ? "无法保存收藏，请检查浏览器存储" : "Unable to save favorites",
      });
    }
  }
  const current = useScene((s) => s.scene.meta.stylePresetId);
  const hasContent = useUi((s) => s.hasContent);
  const importing = useUi((s) => s.importing);
  const custom = useUi((s) => s.customPresets);
  const [group, setGroup] = useState("recommended");
  const modified = useScene(() => app.isTweaked());
  const device = [
    ...STUDIO_PRESETS,
    ...STYLE_PRESETS.filter((p) => p.patch.card?.frame?.id !== "none"),
  ];
  const looks = STYLE_PRESETS.filter((p) => p.patch.card?.frame?.id === "none");
  const catalog = [...device, ...looks, ...custom];
  const scenes =
    group === "saved"
      ? catalog.filter((p) => saved.has(p.id))
      : group === "device"
        ? device
        : group === "style"
          ? looks
          : group === "mine"
            ? custom
            : [...STUDIO_PRESETS.slice(0, 5), ...looks.slice(0, 4)];
  const showHand = group === "recommended" || group === "device";
  const changed = !handheld && hasContent && (!current || modified);
  return (
    <section className={`studio-scenes${compact ? " compact" : ""}`} aria-label="Scene templates">
      {!compact && (
        <div className="scene-head">
          <h2>{zh ? "模板库" : "Templates"}</h2>
          {!handheld && (
            <button className="link" onClick={() => app.ui.set({ modal: "gallery" })}>
              {zh ? "管理样式" : "Manage"}
            </button>
          )}
        </div>
      )}
      <div>
        <div className="scene-groups" role="group" aria-label={zh ? "模板分类" : "Categories"}>
          {Object.entries(groups).map(([key, labels]) => (
            <button
              type="button"
              key={key}
              aria-pressed={group === key}
              onClick={() => setGroup(key)}
            >
              {labels[zh ? 1 : 0]}
            </button>
          ))}
        </div>
        {!compact && (
          <small className="scene-help">
            {changed
              ? zh
                ? "已自定义 · 可在「我的」保存"
                : "Customized · save in Mine"
              : group === "style"
                ? zh
                  ? "只改背景与阴影，保留设备和角度"
                  : "Backdrop and shadow only"
                : zh
                  ? "样机包含设备和构图"
                  : "Mockups include a frame and layout"}
          </small>
        )}
      </div>
      <div className="scene-cards" key={group}>
        {group === "mine" && !handheld && (
          <form
            className="save-scene"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const name = String(new FormData(form).get("name") ?? "").trim();
              if (name && (await app.savePreset(name))) form.reset();
            }}
          >
            <input
              name="name"
              maxLength={60}
              required
              aria-label={zh ? "模板名称" : "Template name"}
              placeholder={zh ? "为当前构图命名" : "Name this design"}
            />
            <button type="submit" disabled={!hasContent}>
              {zh ? "保存" : "Save"}
            </button>
          </form>
        )}
        {showHand && <Handheld />}
        {!scenes.length && (
          <p className="scene-empty">
            {group === "mine"
              ? zh
                ? "保存后可在本机复用构图。"
                : "Save your layout here for reuse."
              : zh
                ? "点击星标收藏模板。"
                : "Star a template to save it."}
          </p>
        )}
        {scenes.map(({ id, name, patch }) => {
          const label = sceneName(name, zh);
          return (
            <div key={id} className="scene-item">
              <button
                type="button"
                disabled={importing}
                data-scene={id}
                aria-pressed={!handheld && !changed && current === id}
                aria-label={label}
                onClick={() => {
                  exitHandheld();
                  app.applyStyle(id);
                  if (!hasContent)
                    void app.loadSample(
                      patch.card?.frame?.id === "phone"
                        ? "sample-mobile-habits"
                        : "sample-dashboard-light",
                    );
                }}
              >
                <span className="scene-art">
                  <StyleThumb styleKey={id} patch={patch} aspect={[4, 3]} target={176} />
                </span>
                <span className="scene-name">{label}</span>
              </button>
              <button
                type="button"
                className="scene-star"
                aria-label={`${zh ? "收藏" : "Favorite"} ${label}`}
                aria-pressed={saved.has(id)}
                onClick={() => toggle(id)}
              >
                {saved.has(id) ? "★" : "☆"}
              </button>
            </div>
          );
        })}
      </div>
      <div className="scene-actions">
        {!handheld && <SceneBatch />}
        {!handheld && <SendToImage />}
        {!handheld && !compact && (
          <button
            type="button"
            className="btn btn-secondary scene-import"
            disabled={importing}
            onClick={() => openFilePicker((file) => void app.loadBlob(file, { source: "file" }))}
          >
            {zh
              ? hasContent
                ? "替换截图"
                : "选择截图"
              : hasContent
                ? "Replace screenshot"
                : "Choose screenshot"}
          </button>
        )}
      </div>
    </section>
  );
}
