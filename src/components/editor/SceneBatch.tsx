"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { STUDIO_PRESETS } from "@/engine/presets/styles";
import { useApp, useScene, useUi } from "./context";
import { sceneName, useZh } from "./language";
import { exportSceneBatch } from "./scene-batch";
import { StyleThumb } from "./StyleThumb";
import "./scene-batch.css";

export function SceneBatch() {
  const app = useApp();
  const zh = useZh();
  const heading = useId();
  const ready = useUi((s) => s.hasContent && !s.importing && s.dbReady);
  const custom = useUi((s) => s.customPresets);
  const current = useScene((s) => s.scene.meta.stylePresetId);
  const dialog = useRef<HTMLDialogElement>(null);
  const job = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [done, setDone] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const busy = saving || done !== null;
  const options = [...custom, ...STUDIO_PRESETS];
  const chosen = options.filter((p) => selected.includes(p.id));
  useEffect(() => {
    if (open) dialog.current?.showModal();
    return () => job.current?.abort();
  }, [open]);

  async function save() {
    if (!name.trim() || busy) return;
    setSaving(true);
    try {
      const rec = await app.savePreset(name, { select: false });
      if (!rec) {
        setMessage(zh ? "未能保存，请检查浏览器存储。" : "Could not save. Check browser storage.");
        return;
      }
      setSelected((prev) => [rec.id, ...prev]);
      setName("");
      setMessage(
        app.db?.persistent
          ? zh
            ? "已保存到本机并选中。"
            : "Saved locally and selected."
          : zh
            ? "存储不可用，仅在本次会话中保留。"
            : "Storage unavailable. Saved for this session only.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function download() {
    if (busy || !chosen.length) return;
    const controller = new AbortController();
    job.current = controller;
    setMessage("");
    setDone(0);
    try {
      const blob = await exportSceneBatch(app, chosen, controller.signal, setDone);
      controller.signal.throwIfAborted();
      app.downloadFile(blob, `mindholt-mock-${chosen.length}-scenes.zip`);
      setMessage(zh ? "ZIP 已生成，下载已启动。" : "ZIP generated. Download started.");
    } catch (error) {
      if (controller.signal.aborted) setMessage(zh ? "已取消。" : "Cancelled.");
      else {
        console.error("Template export failed", error);
        setMessage(
          zh
            ? "导出失败，请检查背景素材或减小导出尺寸。"
            : "Export failed. Check background assets or reduce export size.",
        );
      }
    } finally {
      job.current = null;
      setDone(null);
    }
  }

  return (
    <>
      <button
        className="btn btn-secondary scene-batch-open"
        type="button"
        disabled={!ready}
        aria-haspopup="dialog"
        onClick={() => {
          setMessage("");
          setSelected(current && options.some((p) => p.id === current) ? [current] : []);
          setOpen(true);
        }}
      >
        {zh ? "多模板导出" : "Export scenes"}
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="scene-batch"
            aria-labelledby={heading}
            onKeyDown={(e) => e.stopPropagation()}
            onClose={() => setOpen(false)}
            onCancel={(e) => {
              if (busy) {
                e.preventDefault();
                job.current?.abort();
              }
            }}
          >
            <div className="scene-batch-top">
              <h2 id={heading}>{zh ? "多模板导出" : "Export scenes"}</h2>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => dialog.current?.close()}
              >
                {zh ? "关闭" : "Close"}
              </button>
            </div>
            <p>
              {zh
                ? "沿用当前导出设置，每个模板生成一张静态图片。"
                : "One still image per template, using your current export settings."}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              <input
                value={name}
                maxLength={60}
                disabled={busy}
                aria-label={zh ? "模板名称" : "Template name"}
                placeholder={zh ? "为当前样式命名" : "Name your current style"}
                onChange={(e) => setName(e.target.value)}
              />
              <button className="btn btn-secondary" type="submit" disabled={busy || !name.trim()}>
                {zh ? "保存当前样式" : "Save current style"}
              </button>
            </form>
            <div className="scene-batch-grid">
              {options.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  aria-pressed={selected.includes(p.id)}
                  disabled={busy}
                  onClick={() =>
                    setSelected((ids) =>
                      ids.includes(p.id) ? ids.filter((id) => id !== p.id) : [...ids, p.id],
                    )
                  }
                >
                  <span className="scene-art">
                    <StyleThumb patch={p.patch} styleKey={p.id} target={174} aspect={[4, 3]} />
                  </span>
                  <span className="scene-name">
                    {selected.includes(p.id) && "✓ "}
                    {"family" in p ? sceneName(p.name, zh) : p.name}
                  </span>
                </button>
              ))}
            </div>
            <div role="status">
              {done === null
                ? message
                : `${zh ? "处理中" : "Rendering"} ${done} / ${chosen.length}`}
            </div>
            <div className="scene-batch-footer">
              <button
                className="btn btn-secondary"
                type="button"
                disabled={busy}
                onClick={() =>
                  setSelected(chosen.length === options.length ? [] : options.map((p) => p.id))
                }
              >
                {chosen.length === options.length
                  ? zh
                    ? "取消全选"
                    : "Clear all"
                  : zh
                    ? "全选"
                    : "Select all"}
              </button>
              {done !== null ? (
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => job.current?.abort()}
                >
                  {zh ? "取消导出" : "Cancel export"}
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  type="button"
                  disabled={!chosen.length || busy}
                  onClick={() => void download()}
                >
                  {zh ? "导出 ZIP" : "Export ZIP"} ({chosen.length})
                </button>
              )}
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
