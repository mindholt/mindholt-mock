"use client";
/**
 * The Screens tray: Single or one of six multi-screen layouts, and, only
 * while a layout is on, its screen count and its two or three knobs. It edits
 * the image on stage only (in a batch too: a layout is part of that image's
 * design, like its screenshot), so it sits above the All / This image switch
 * and never shows an override mark.
 */
import { memo, useId, useMemo, useState } from "react";
import { COMPOSITIONS, compose } from "@/engine/presets/compositions";
import {
  type LayoutDef,
  type LayoutId,
  type LayoutParamDef,
  LAYOUTS,
  activeLayout,
  emptySlots,
  isVideoScene,
} from "@/engine";
import { Segmented, focusNextFrame } from "../ui/controls";
import { Slider } from "../ui/Slider";
import { useBatch } from "./batch-ui";
import { useApp, useScene, useUi } from "./context";
import { useZh } from "./language";
import { SceneThumb } from "./SceneThumb";

const layoutNames: Record<LayoutId, string> = {
  single: "单屏",
  "side-by-side": "并排",
  overlap: "交叠",
  hero: "主次",
  cascade: "阶梯",
  fan: "扇形",
  grid: "网格",
};
const knobs = {
  spacing: "间距",
  tilt: "倾斜",
  overlap: "重叠",
  angle: "方向",
  size: "侧屏大小",
  step: "步距",
  spread: "展开",
  gap: "间隔",
};

function CompositionPicker() {
  const [open, setOpen] = useState(false);
  const zh = useZh();
  return (
    <details
      className="composition-picker"
      style={{ marginTop: 12 }}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
        {zh ? "发布构图模板" : "Launch compositions"}
      </summary>
      {open && <CompositionChoices />}
    </details>
  );
}

function CompositionChoices() {
  const app = useApp();
  const zh = useZh();
  const source = useScene((s) => s.scene);
  const choices = useMemo(
    () => COMPOSITIONS.map((preset) => ({ preset, scene: compose(source, preset) })),
    [source],
  );
  const remaining = emptySlots(source);
  return (
    <>
      <div className="presets" style={{ marginTop: 10 }}>
        {choices.map(({ preset, scene }) => {
          const label = zh ? preset.zh : preset.name;
          return (
            <button
              type="button"
              key={preset.id}
              className="preset"
              data-composition={preset.id}
              onClick={() => {
                app.store.update((current) => compose(current, preset), { label });
                app.announce(label);
              }}
            >
              <div className="thumb">
                <SceneThumb scene={scene} target={115} priority={6} />
              </div>
              <span className="name">
                {label} · {preset.layout.count}
              </span>
            </button>
          );
        })}
      </div>
      {remaining.length > 0 && (
        <button
          type="button"
          className="link"
          style={{ marginTop: 10 }}
          onClick={() => app.screens.pick(remaining[0]!)}
        >
          {zh
            ? `添加截图 · 还缺 ${remaining.length} 张`
            : `Add screenshot · ${remaining.length} left`}
        </button>
      )}
    </>
  );
}

/** Short tile labels (the full names are the accessible names). */
const SHORT: Record<LayoutId, string> = {
  single: "Single",
  "side-by-side": "Row",
  overlap: "Overlap",
  hero: "Hero",
  cascade: "Cascade",
  fan: "Fan",
  grid: "Grid",
};

interface Card {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Degrees, about (cx, cy). */
  rot?: number;
  cx?: number;
  cy?: number;
  /** Cards further back are fainter. */
  o?: number;
}

const fan = (rot: number, o?: number): Card => ({
  x: 9,
  y: 3,
  w: 8,
  h: 12.5,
  rot,
  cx: 13,
  cy: 24,
  ...(o ? { o } : {}),
});

/** Each layout as a few screens on the frame icons' 26 × 22 grid, back to front. */
const CARDS: Record<LayoutId, Card[]> = {
  single: [{ x: 4, y: 4, w: 18, h: 14 }],
  "side-by-side": [
    { x: 2, y: 6, w: 10, h: 10 },
    { x: 14, y: 6, w: 10, h: 10 },
  ],
  overlap: [
    { x: 3, y: 3, w: 13, h: 10, o: 0.55 },
    { x: 10, y: 9, w: 13, h: 10 },
  ],
  hero: [
    { x: 2, y: 7, w: 8, h: 9, o: 0.55 },
    { x: 16, y: 7, w: 8, h: 9, o: 0.55 },
    { x: 8.5, y: 3.5, w: 9, h: 15 },
  ],
  cascade: [
    { x: 12, y: 2, w: 11.5, h: 8.5, o: 0.4 },
    { x: 7.5, y: 6.25, w: 11.5, h: 8.5, o: 0.65 },
    { x: 3, y: 10.5, w: 11.5, h: 8.5 },
  ],
  fan: [fan(-20, 0.55), fan(20, 0.55), fan(0)],
  grid: [
    { x: 3, y: 3, w: 9, h: 7 },
    { x: 14, y: 3, w: 9, h: 7 },
    { x: 3, y: 12, w: 9, h: 7 },
    { x: 14, y: 12, w: 9, h: 7 },
  ],
};

const cardRect = (c: Card, extra: Record<string, string | number> = {}) => (
  <rect
    x={c.x}
    y={c.y}
    width={c.w}
    height={c.h}
    rx={2}
    transform={c.rot ? `rotate(${c.rot} ${c.cx} ${c.cy})` : undefined}
    {...extra}
  />
);

/**
 * A layout's schematic in the frame icons' style (1.6 px strokes, round
 * corners). Cards in front hide the ones behind them (a mask with a small
 * gap), so the icon reads as depth on any tile colour.
 */
export function LayoutIcon({ id, className }: { id: LayoutId; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const cards = CARDS[id];
  return (
    <svg className={className} viewBox="0 0 26 22" fill="none" aria-hidden="true">
      {cards.map((c, k) => {
        const front = cards.slice(k + 1);
        const mask = front.length ? `${uid}m${k}` : undefined;
        return (
          <g key={k}>
            {mask && (
              <mask id={mask} maskUnits="userSpaceOnUse" x="-4" y="-4" width="34" height="30">
                <rect x="-4" y="-4" width="34" height="30" fill="#fff" />
                {front.map((f, j) => (
                  <g key={j}>{cardRect(f, { fill: "#000", stroke: "#000", strokeWidth: 3.6 })}</g>
                ))}
              </mask>
            )}
            {/* The mask goes on a group, so it isn't turned with a rotated card. */}
            <g mask={mask ? `url(#${mask})` : undefined} opacity={c.o}>
              {cardRect(c, { stroke: "currentColor", strokeWidth: 1.6 })}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

function paramValue(p: LayoutParamDef, v: number): number {
  return p.unit === "deg" ? Math.round(v) : Math.round(v * 100);
}

function ParamSlider({ p, value }: { p: LayoutParamDef; value: number }) {
  const app = useApp();
  const zh = useZh();
  const deg = p.unit === "deg";
  return (
    <Slider
      label={zh ? knobs[p.key] : p.label}
      value={paramValue(p, value)}
      min={deg ? p.min : p.min * 100}
      max={deg ? p.max : p.max * 100}
      centered={deg}
      format={(v) => (deg ? `${Math.round(v)}°` : `${Math.round(v)}`)}
      valueText={(v) =>
        zh
          ? `${Math.round(v)}${deg ? " 度" : "%"}`
          : deg
            ? `${Math.round(v)} degrees`
            : `${Math.round(v)} percent`
      }
      onChange={(v) => app.screens.setParam(p.key, deg ? v : v / 100)}
    />
  );
}

function Knobs({ def }: { def: LayoutDef }) {
  const app = useApp();
  const zh = useZh();
  const spec = useScene((s) => s.scene.layout);
  const count = useScene((s) => activeLayout(s.scene)?.count ?? def.defaultCount);
  const counts: string[] = [];
  for (let n = def.minCount; n <= def.maxCount; n++) counts.push(String(n));
  return (
    <div className="screens-knobs" data-testid="screens-knobs">
      {counts.length > 1 && (
        <div className="field screens-count">
          <span className="label">{zh ? "屏幕数" : "Count"}</span>
          <Segmented
            label={zh ? "屏幕数量" : "Number of screens"}
            value={String(count)}
            onChange={(v) => app.screens.setCount(Number(v))}
            options={counts.map((c) => ({
              value: c,
              label: c,
              title: zh ? `${c} 屏` : `${c} screens`,
            }))}
          />
        </div>
      )}
      {def.params.map((p) => (
        <ParamSlider key={p.key} p={p} value={spec?.params?.[p.key] ?? p.default} />
      ))}
    </div>
  );
}

export const ScreensTray = memo(function ScreensTray({ bare = false }: { bare?: boolean }) {
  const app = useApp();
  const zh = useZh();
  const mode = useUi((s) => s.mode);
  const hasContent = useUi((s) => s.hasContent);
  const image = useScene(
    (s) => s.scene.content.kind === "image" && !!s.scene.content.assetId && !isVideoScene(s.scene),
  );
  const current = useScene((s) => activeLayout(s.scene)?.id ?? "single");
  const tuned = useScene((s) => !!activeLayout(s.scene) && !!s.scene.layout?.params);
  const batch = !!useBatch();
  if (mode !== "screenshot" || !hasContent || !image) return null;
  const def = LAYOUTS.find((l) => l.id === current)!;

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : 0;
    const u = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d && !u) return;
    e.preventDefault();
    e.stopPropagation();
    const root = e.currentTarget;
    const i = LAYOUTS.findIndex((l) => l.id === current);
    const next = LAYOUTS[(i + d + u + LAYOUTS.length) % LAYOUTS.length]!;
    // Arrowing through the layouts is one undo step.
    app.screens.setLayout(next.id, { coalesce: "screens-layout-keys" });
    focusNextFrame(() => root.querySelector<HTMLButtonElement>(`[data-layout="${next.id}"]`));
  };

  return (
    <section className="tray screens-tray" aria-labelledby="t-screens" data-testid="screens-tray">
      {!bare ? (
        <div className="tray-head">
          <h2 id="t-screens">
            {zh ? "多屏布局" : "Screens"}
            {batch && <span className="sr-only">{zh ? "，仅本图" : ", this image only"}</span>}
          </h2>
          <span className="head-links">
            {/* In a batch, All never changes screens: say whose they are instead of the name. */}
            {(batch || !tuned) && (
              <span
                className="meta"
                data-testid="screens-meta"
                title={
                  batch ? (zh ? "每张图片有独立布局" : "Each image has its own screens") : undefined
                }
              >
                {batch ? (zh ? "当前图片" : "This image") : zh ? layoutNames[def.id] : def.label}
              </span>
            )}
            {tuned && (
              <button
                type="button"
                className="link quiet"
                data-testid="screens-reset"
                aria-label={
                  zh
                    ? "重置多屏布局参数"
                    : `Reset ${def.params.map((p) => p.label.toLowerCase()).join(" and ")}`
                }
                onClick={() => app.screens.resetParams()}
              >
                {zh ? "重置" : "Reset"}
              </button>
            )}
          </span>
        </div>
      ) : (
        <div className="sub screens-sub" id="t-screens">
          {zh ? "多屏布局" : "Screens"}
          {batch && (
            <span className="meta-txt" data-testid="screens-meta">
              <span className="sr-only">, </span>
              {zh ? "当前图片" : "This image"}
            </span>
          )}
        </div>
      )}
      <div
        className="frames screens-row"
        role="radiogroup"
        aria-label={zh ? "多屏布局" : "Screens layout"}
        onKeyDown={onKey}
      >
        {LAYOUTS.map((l) => {
          const on = l.id === current;
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              data-layout={l.id}
              aria-checked={on}
              aria-label={zh ? layoutNames[l.id] : l.label}
              tabIndex={on ? 0 : -1}
              title={zh ? layoutNames[l.id] : `${l.label}: ${l.description}`}
              className={`tile labelled${on ? " on" : ""}`}
              onClick={() => app.screens.setLayout(l.id)}
            >
              <LayoutIcon id={l.id} />
              <span className="tile-label" aria-hidden="true">
                {zh ? layoutNames[l.id] : SHORT[l.id]}
              </span>
            </button>
          );
        })}
      </div>
      {current !== "single" && <Knobs key={current} def={def} />}
      {!batch && <CompositionPicker />}
      {bare && <div className="hr" />}
    </section>
  );
});
