"use client";
/** Contextual inspector for annotations: properties of the selection plus the list. */
import { useState } from "react";
import type { Annotation } from "@/engine";
import { ANNOTATION_FONTS } from "@/lib/fonts";
import { Icon, type IconName } from "../icons";
import { Segmented, Switch } from "../ui/controls";
import { Slider } from "../ui/Slider";
import { ANN_COLOURS } from "./app";
import { useApp, useScene, useUi } from "./context";
import { ColourButton } from "./Inspector";
import { useZh } from "./language";

const META: Record<Annotation["kind"], { name: string; icon: IconName; desc: string }> = {
  text: { name: "Text", icon: "text", desc: "Double-click to edit · drag the corner to resize" },
  arrow: { name: "Arrow", icon: "arrow", desc: "Drag the ends · middle dot bends it" },
  rect: { name: "Highlight", icon: "rect", desc: "Drag the handles · ⇧ for a square" },
  redact: { name: "Blur", icon: "blur", desc: "Solid hides text completely" },
};

/** Helper line under the heading; a solid redaction says what it does, the others point to it. */
function helpLine(a: Annotation): string {
  return a.kind === "redact" && a.mode === "solid" ? "Hides text completely" : META[a.kind].desc;
}

const TOOL_HINT: Record<string, { name: string; icon: IconName; desc: string }> = {
  text: { name: "Text", icon: "text", desc: "Click anywhere on the canvas to type" },
  arrow: { name: "Arrow", icon: "arrow", desc: "Drag on the canvas to draw an arrow" },
  rect: { name: "Highlight", icon: "rect", desc: "Drag on the canvas to draw a box" },
  redact: { name: "Blur", icon: "blur", desc: "Drag over anything private" },
  select: {
    name: "Annotations",
    icon: "cursor",
    desc: "Pick a tool below, or select an annotation",
  },
};

function detail(a: Annotation): string {
  switch (a.kind) {
    case "text":
      return `“${a.text.length > 18 ? `${a.text.slice(0, 18)}…` : a.text}”`;
    case "arrow":
      return `${a.curve ? "curved" : "straight"} · ${Math.round(a.width)}`;
    case "rect":
      return a.style;
    case "redact":
      return a.mode === "solid"
        ? "solid"
        : `${a.mode === "blur" ? "strength" : "pixels"} ${Math.round(a.strength)}`;
  }
}

export function Colours({
  value,
  onPick,
}: {
  value: string;
  onPick: (c: string, final: boolean) => void;
}) {
  const norm = value.toLowerCase().slice(0, 7);
  const isCustom = !ANN_COLOURS.some((c) => c.toLowerCase() === norm);
  return (
    <div className="ann-colours" role="group" aria-label="Colour">
      {ANN_COLOURS.map((c) => (
        <button
          key={c}
          type="button"
          className={`sw sm${c.toLowerCase() === norm ? " on" : ""}`}
          style={{ background: c }}
          aria-label={`Colour ${c}`}
          aria-pressed={c.toLowerCase() === norm}
          onClick={() => onPick(c, true)}
        />
      ))}
      <ColourButton
        className={`sw sm add rainbow${isCustom ? " on" : ""}`}
        value={value}
        label="Custom colour"
        onChange={onPick}
      />
    </div>
  );
}

const SOLID_COLOURS = [
  { value: "#000000", label: "Black" },
  { value: "#ffffff", label: "White" },
] as const;

/** A solid redaction's colour: auto (dark or light to suit the shot), black, white or any colour. */
function SolidColours({
  value,
  onPick,
}: {
  value: string;
  onPick: (c: string, final: boolean) => void;
}) {
  const norm = value.toLowerCase();
  const isCustom = norm !== "auto" && !SOLID_COLOURS.some((c) => c.value === norm);
  return (
    <div className="ann-colours start" role="group" aria-label="Box colour">
      <button
        type="button"
        className={`sw sm auto${norm === "auto" ? " on" : ""}`}
        aria-label="Auto: dark or light to suit the screenshot"
        title="Auto"
        aria-pressed={norm === "auto"}
        onClick={() => onPick("auto", true)}
      />
      {SOLID_COLOURS.map((c) => (
        <button
          key={c.value}
          type="button"
          className={`sw sm${c.value === norm ? " on" : ""}`}
          style={{ background: c.value }}
          aria-label={c.label}
          title={c.label}
          aria-pressed={c.value === norm}
          onClick={() => onPick(c.value, true)}
        />
      ))}
      <ColourButton
        className={`sw sm add rainbow${isCustom ? " on" : ""}`}
        value={isCustom ? value : "#2a1f1a"}
        label="Custom colour"
        onChange={onPick}
      />
    </div>
  );
}

/** `quickColours`: the colour row is shown elsewhere (the phone sheet puts it under the tools). */
export function AnnotationInspector({ quickColours = false }: { quickColours?: boolean }) {
  const app = useApp();
  const annotations = useScene((s) => s.scene.annotations);
  const selection = useScene((s) => s.selection);
  const tool = useUi((s) => s.tool);
  const annColor = useUi((s) => s.annColor);
  const a = annotations.find((x) => x.id === selection);
  const [dragId, setDragId] = useState<string | null>(null);
  const up = (patch: Partial<Annotation>, key?: string) =>
    a && app.updateAnnotation(a.id, patch, key ?? `ann:${a.id}:${Object.keys(patch).join(",")}`);
  const back = () => {
    app.setTool("select");
    app.store.select(null);
    app.ui.set({ editingText: null });
  };
  const zh = useZh();
  const names = { select: "标注", text: "文字", arrow: "箭头", rect: "高亮", redact: "遮挡" };
  const hints = {
    select: "选择下方工具或已有标注",
    text: a ? "双击编辑文字，拖动角点调整大小" : "点击画布添加文字",
    arrow: a ? "拖动端点调整位置，中间控制点调整弧度" : "在画布上拖动以绘制箭头",
    rect: a ? "拖动控制点调整大小，按住 Shift 绘制正方形" : "在画布上拖动以绘制高亮框",
    redact: "拖动选区遮挡内容，隐私信息建议用纯色覆盖",
  };
  const head = a ? { ...META[a.kind], desc: helpLine(a) } : TOOL_HINT[tool]!;

  return (
    <>
      <section className="tray" aria-label="Annotation properties" data-testid="annotation-props">
        <div className="tray-head" style={{ marginBottom: 10 }}>
          <button type="button" className="link back" onClick={back}>
            <Icon name="chevronLeft" size="sm" /> {zh ? "样式" : "Style"}
          </button>
          <span className="meta">
            {annotations.length}{" "}
            {zh ? "个标注" : annotations.length === 1 ? "annotation" : "annotations"}
          </span>
        </div>
        <div className="ann-head">
          <span className="badge" aria-hidden="true">
            <Icon name={head.icon} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="ttl">{zh ? names[a?.kind ?? tool] : head.name}</h2>
            <div className="desc">{zh ? hints[a?.kind ?? tool] : head.desc}</div>
          </div>
          {a && (
            <>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Delete ${head.name.toLowerCase()} (⌫)`}
                title="Delete (⌫)"
                data-testid="delete-annotation"
                onClick={() => app.deleteAnnotation(a.id)}
              >
                <Icon name="trash" />
              </button>
            </>
          )}
        </div>

        {!a && tool !== "redact" && !quickColours && (
          <>
            <div className="sub">{zh ? "颜色" : "Colour"}</div>
            <Colours value={annColor} onPick={(c) => app.ui.set({ annColor: c })} />
          </>
        )}

        {a?.kind === "text" && (
          <>
            <div className="sub">{zh ? "文字" : "Text"}</div>
            <label className="input area">
              <span className="sr-only">Text</span>
              <textarea
                value={a.text}
                rows={2}
                onChange={(e) => up({ text: e.target.value }, `text:${a.id}`)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
            {!quickColours && (
              <>
                {!quickColours && (
                  <>
                    <div className="sub">{zh ? "颜色" : "Colour"}</div>
                    <Colours
                      value={a.color}
                      onPick={(c, f) => up({ color: c }, f ? undefined : `ann:${a.id}:color`)}
                    />
                  </>
                )}
              </>
            )}
            <div style={{ marginTop: 12 }}>
              <Slider
                label={zh ? "字号" : "Size"}
                value={a.size}
                min={12}
                max={200}
                typedMax={600}
                onChange={(v) => up({ size: v })}
              />
            </div>
            <div className="sub">{zh ? "字体" : "Font"}</div>
            <Segmented
              label="Font"
              value={a.font}
              onChange={(v) => {
                const f = ANNOTATION_FONTS.find((x) => x.id === v)!;
                up({ font: v, weight: f.weight });
              }}
              options={ANNOTATION_FONTS.map((f) => ({ value: f.id, label: f.label }))}
            />
            <div className="sub">{zh ? "对齐" : "Align"}</div>
            <Segmented
              label="Align"
              value={a.align}
              onChange={(v) => up({ align: v })}
              options={[
                { value: "left", label: "Left", icon: <Icon name="alignLeft" size="sm" /> },
                { value: "center", label: "Centre", icon: <Icon name="alignCenter" size="sm" /> },
                { value: "right", label: "Right", icon: <Icon name="alignRight" size="sm" /> },
              ]}
            />
            <div className="toggle-row" style={{ marginTop: 8 }}>
              <span className="label">{zh ? "文字底色" : "Pill behind text"}</span>
              {a.background && (
                <ColourButton
                  value={a.background}
                  label="Pill colour"
                  alpha
                  onChange={(c, f) => up({ background: c }, f ? undefined : `ann:${a.id}:bg`)}
                />
              )}
              <Switch
                checked={!!a.background}
                label="Pill behind text"
                onChange={(v) =>
                  up({
                    background: v
                      ? a.color.toLowerCase() === "#ffffff"
                        ? "#ff4f7b"
                        : "#ffffff"
                      : null,
                  })
                }
              />
            </div>
          </>
        )}

        {a?.kind === "arrow" && (
          <>
            {!quickColours && (
              <>
                {!quickColours && (
                  <>
                    <div className="sub">{zh ? "颜色" : "Colour"}</div>
                    <Colours
                      value={a.color}
                      onPick={(c, f) => up({ color: c }, f ? undefined : `ann:${a.id}:color`)}
                    />
                  </>
                )}
              </>
            )}
            <div style={{ marginTop: 12 }}>
              <Slider
                label={zh ? "线宽" : "Width"}
                value={a.width}
                min={1}
                max={24}
                onChange={(v) => up({ width: v })}
              />
              <Slider
                label={zh ? "弧度" : "Curve"}
                value={a.curve}
                min={-1}
                max={1}
                step={0.05}
                centered
                format={(v) => v.toFixed(2)}
                onChange={(v) => up({ curve: v })}
              />
            </div>
            <div className="sub" style={{ marginTop: 12 }}>
              {zh ? "箭头形状" : "Head"}
            </div>
            <Segmented
              label="Arrow head"
              value={a.head}
              onChange={(v) => up({ head: v })}
              options={[
                { value: "triangle", label: zh ? "三角" : "Triangle" },
                { value: "line", label: zh ? "线条" : "Line" },
                { value: "none", label: zh ? "无" : "None" },
              ]}
            />
          </>
        )}

        {a?.kind === "rect" && (
          <>
            <div className="sub">{zh ? "样式" : "Style"}</div>
            <Segmented
              label="Highlight style"
              value={a.style}
              onChange={(v) => up({ style: v })}
              options={[
                { value: "outline", label: zh ? "描边" : "Outline" },
                { value: "fill", label: zh ? "荧光笔" : "Marker" },
                { value: "spotlight", label: zh ? "聚光" : "Spotlight" },
              ]}
            />
            {a.style !== "spotlight" && (
              <>
                {!quickColours && (
                  <>
                    <div className="sub">{zh ? "颜色" : "Colour"}</div>
                    <Colours
                      value={a.color}
                      onPick={(c, f) => up({ color: c }, f ? undefined : `ann:${a.id}:color`)}
                    />
                  </>
                )}
              </>
            )}
            <div style={{ marginTop: 12 }}>
              {a.style === "outline" && (
                <Slider
                  label={zh ? "线宽" : "Width"}
                  value={a.width}
                  min={1}
                  max={24}
                  onChange={(v) => up({ width: v })}
                />
              )}
              <Slider
                label={zh ? "圆角" : "Corners"}
                value={a.radius}
                min={0}
                max={60}
                onChange={(v) => up({ radius: v })}
              />
            </div>
          </>
        )}

        {a?.kind === "redact" && (
          <>
            <div className="sub">{zh ? "模式" : "Mode"}</div>
            <Segmented
              label="Redaction mode"
              value={a.mode}
              onChange={(v) => up({ mode: v })}
              options={[
                { value: "blur", label: zh ? "模糊" : "Blur" },
                { value: "pixelate", label: zh ? "马赛克" : "Pixelate" },
                { value: "solid", label: zh ? "纯色" : "Solid" },
              ]}
            />
            {a.mode === "solid" ? (
              <>
                <div className="sub">{zh ? "颜色" : "Colour"}</div>
                <SolidColours
                  value={a.fill ?? "auto"}
                  onPick={(c, f) => up({ fill: c }, f ? undefined : `ann:${a.id}:fill`)}
                />
              </>
            ) : (
              <div style={{ marginTop: 12 }}>
                <Slider
                  label={zh ? "强度" : "Strength"}
                  value={a.strength}
                  min={2}
                  max={60}
                  onChange={(v) => up({ strength: v })}
                />
              </div>
            )}
          </>
        )}

        {a && a.kind !== "redact" && (
          <div className="toggle-row" style={{ marginTop: 8 }}>
            <span className="label">{zh ? "跟随截图移动" : "Moves with screenshot"}</span>
            <Switch
              checked={a.anchor === "content"}
              label="Moves with screenshot"
              onChange={(v) => convertAnchor(app, a, v ? "content" : "canvas")}
            />
          </div>
        )}
      </section>

      <section className="tray" aria-labelledby="t-anns">
        <div className="tray-head">
          <h2 id="t-anns">{zh ? "标注图层" : "Annotations"}</h2>
          <span className="meta">
            {annotations.length > 1 ? (zh ? "拖动排序" : "drag to reorder") : ""}
          </span>
        </div>
        {annotations.length === 0 ? (
          <p className="note" style={{ marginTop: 0 }}>
            {zh
              ? "选择底部工具，在截图上添加标注。"
              : "Nothing yet. Pick a tool from the dock and draw on your screenshot."}
          </p>
        ) : (
          <ul className="ann-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {[...annotations].reverse().map((x) => {
              const m = META[x.kind];
              const on = x.id === selection;
              return (
                <li
                  key={x.id}
                  draggable
                  onDragStart={(e) => {
                    setDragId(x.id);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/x-annotation", x.id);
                  }}
                  onDragOver={(e) => {
                    if (dragId) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!dragId || dragId === x.id) return;
                    app.moveAnnotation(
                      dragId,
                      annotations.findIndex((q) => q.id === x.id),
                    );
                    setDragId(null);
                  }}
                  onDragEnd={() => setDragId(null)}
                  style={{ opacity: dragId === x.id ? 0.5 : 1 }}
                >
                  <button
                    type="button"
                    className={`menu-item${on ? " active current" : ""}`}
                    aria-pressed={on}
                    onClick={() => {
                      app.setTool("select");
                      app.store.select(x.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                        e.preventDefault();
                        e.stopPropagation();
                        const i = annotations.findIndex((q) => q.id === x.id);
                        app.moveAnnotation(x.id, i + (e.key === "ArrowUp" ? 1 : -1));
                      }
                    }}
                  >
                    <span style={{ color: "var(--sc-ink-2)", display: "grid" }}>
                      <Icon name={m.icon} />
                    </span>
                    <b style={{ fontWeight: 600 }}>{zh ? names[x.kind] : m.name}</b>
                    <span className="muted" style={{ fontSize: 12, marginLeft: "auto" }}>
                      {detail(x)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <div className="foot-note">
        <Icon name="keyboard" size="sm" />{" "}
        {zh
          ? "T 文字 · A 箭头 · R 高亮 · B 遮挡 · Esc 完成"
          : "T text · A arrow · R box · B blur · Esc done"}
      </div>
    </>
  );
}

/** Switch anchors while keeping the annotation where it is on screen. */
function convertAnchor(
  app: ReturnType<typeof useApp>,
  a: Annotation,
  anchor: "content" | "canvas",
) {
  if (a.anchor === anchor || a.kind === "redact") return;
  app.reanchor(a.id, anchor);
}
