"use client";
/**
 * The inspector: Styles → Background → Screens → Layout (+ 3D tilt) → Frame, or the
 * contextual annotation inspector when a tool or annotation is active.
 * Every control writes the scene directly; the preview re-renders live.
 */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  type BackgroundFill,
  type BackgroundPreset,
  type CanvasAnchor,
  BACKGROUND_PRESETS,
  GRADIENT_PRESETS,
  MESH_PRESETS,
  WALLPAPER_PRESETS,
  getBackgroundPreset,
  getStylePreset,
  importImage,
  isVideoScene,
  layoutScene,
  resolveFrame,
} from "@/engine";
import { LICENSES_URL, MINDHOLT_HUB_URL, UPSTREAM_URL } from "@/config/site";
import { fillToCss } from "@/lib/fill-css";
import { StudioScenes } from "./StudioScenes";
import { Icon, type IconName } from "../icons";
import { ColorPicker } from "../ui/ColorPicker";
import { Popover, Segmented, Switch, focusNextFrame } from "../ui/controls";
import { Slider } from "../ui/Slider";
import { AnnotationInspector } from "./AnnotationInspector";
import { styleName } from "./app";
import { useApp, useScene, useUi } from "./context";
import { openFilePicker } from "./EmptyState";
import { StyleThumb } from "./StyleThumb";
import { GradientEditor } from "./GradientEditor";
import { MotionTray } from "./MotionTray";
import { CodeTray, ThemesTray, WindowTray } from "./CodeInspector";
import { CardTray, PostStylesTray, PostTray } from "./PostInspector";
import { HeadlineTray, SetStylesTray, SetTray, SlideTray } from "./AppStoreInspector";
import { BatchScope, OverrideDot, OverrideReset } from "./BatchScope";
import { ScreensTray } from "./ScreensTray";
import { useZh } from "./language";
import { onInspectorJump } from "./inspector-navigation-events";
import "./inspector-navigation.css";

const DEFAULT_ROW = ["paper", "midnight", "satin", "mint-julep", "sherbet", "grape-soda"];

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

export function useStyleRow(max = 6) {
  const current = useScene((s) => s.scene.meta.stylePresetId);
  const [row, setRow] = useState<string[]>(DEFAULT_ROW.slice(0, max));
  useEffect(() => {
    if (!current || row.includes(current)) return;
    // A style applied from elsewhere (gallery, shortcuts) joins the front of the row.
    setRow((r) => [current, ...r.filter((x) => x !== current)].slice(0, max));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  return { row, current };
}

export const StylesTray = memo(function StylesTray() {
  const app = useApp();
  const zh = useZh();
  const { row, current } = useStyleRow();
  const custom = useUi((s) => s.customPresets);
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button.preset"));
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key];
    if (!d) return;
    e.preventDefault();
    btns[Math.max(0, Math.min(btns.length - 1, i + d))]?.focus();
  };
  return (
    <section className="tray" aria-labelledby="t-styles" data-testid="styles-tray">
      <div className="tray-head">
        <h2 id="t-styles">{zh ? "样式" : "Styles"}</h2>
        <span className="head-links">
          <button
            type="button"
            className="link quiet"
            title={
              zh
                ? "随机更换样式、背景、角度与画框 (S)"
                : "Shuffle style, background, tilt and frame (S)"
            }
            data-testid="shuffle"
            onClick={() => app.shuffle()}
          >
            <Icon name="shuffle" size="xs" /> {zh ? "随机" : "Shuffle"}{" "}
            <span className="kbd">S</span>
          </button>
          <button
            type="button"
            className="link"
            onClick={(e) => {
              // Safari doesn't focus buttons on click; focus it so closing the jar returns here.
              e.currentTarget.focus();
              app.ui.set({ modal: "gallery" });
            }}
          >
            {zh ? "全部样式" : "All styles"} <span className="kbd">G</span>
          </button>
        </span>
      </div>
      <div className="presets" onKeyDown={onKey}>
        {row.map((id, i) => {
          const p = getStylePreset(id);
          const c = custom.find((x) => x.id === id);
          const patch = p?.patch ?? c?.patch;
          if (!patch) return null;
          const name = p?.name ?? c?.name ?? id;
          return (
            <button
              key={id}
              type="button"
              className={`preset${current === id ? " on" : ""}`}
              aria-pressed={current === id}
              aria-label={zh ? `样式 ${name}（${i + 1}）` : `${name} style (${i + 1})`}
              title={name}
              onClick={() => {
                app.applyStyle(id);
                app.announce(zh ? `已应用样式 ${name}` : `Style: ${name}`);
              }}
            >
              <div className="thumb">
                <StyleThumb styleKey={id} patch={patch} aspect={[4, 3]} target={96} priority={10} />
                {current === id && (
                  <span className="sel-check" aria-hidden="true">
                    <Icon name="check" size="xs" />
                  </span>
                )}
              </div>
              <span className="name">{name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
});

// ---------------------------------------------------------------------------
// Background
// ---------------------------------------------------------------------------

const FEATURED = [
  "sherbet",
  "sherbet-linear",
  "tangerine-dream",
  "lemonade",
  "mint-julep",
  "blueberry-soda",
  "grape-soda",
  "cotton-candy",
  "peach-fizz",
  "sea-glass",
  "dusk-candy",
  "aurora-pop",
  "licorice-gradient",
  "cream",
];

type BgTab = "gradient" | "mesh" | "solid" | "image";

function sameFill(a: BackgroundFill, b: BackgroundFill): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function presetFor(fill: BackgroundFill): BackgroundPreset | undefined {
  return BACKGROUND_PRESETS.find((b) => sameFill(b.fill, fill));
}

function tabFor(fill: BackgroundFill): BgTab {
  const p = presetFor(fill);
  if (p && FEATURED.includes(p.id)) return "gradient";
  switch (fill.kind) {
    case "mesh":
      return "mesh";
    case "solid":
    case "none":
      return "solid";
    case "image":
      return "image";
    default:
      return "gradient";
  }
}

function bgName(fill: BackgroundFill, zh: boolean): string {
  if (fill.kind === "auto") return zh ? "截图取色" : "From your shot";
  if (fill.kind === "none") return zh ? "透明" : "Transparent";
  const p = presetFor(fill);
  if (p) return p.label;
  if (fill.kind === "image") {
    if (fill.assetId.startsWith("builtin:studio-")) return zh ? "场景背景" : "Studio scene";
    return zh ? "自选图片" : "Your image";
  }
  if (fill.kind === "solid") return fill.color.toUpperCase();
  return zh ? "自定义" : "Custom";
}

function Swatch({
  fill,
  label,
  on,
  onClick,
  palette,
  small,
}: {
  fill: BackgroundFill;
  label: string;
  on: boolean;
  onClick: () => void;
  palette?: Parameters<typeof fillToCss>[1];
  small?: boolean;
}) {
  return (
    <button
      type="button"
      className={`sw${on ? " on" : ""}${small ? " sm" : ""}${fill.kind === "none" ? " transparent" : ""}`}
      style={fill.kind === "none" ? undefined : { background: fillToCss(fill, palette ?? null) }}
      aria-label={label}
      aria-pressed={on}
      title={label}
      onClick={onClick}
    />
  );
}

/** A colour dot that opens the colour picker. */
export function ColourButton({
  value,
  onChange,
  label,
  alpha,
  className = "colour-dot",
  size,
}: {
  value: string;
  onChange: (hex: string, final: boolean) => void;
  label: string;
  alpha?: boolean;
  className?: string;
  size?: number;
}) {
  const app = useApp();
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const palette = useScene((s) => {
    const c = s.scene.content;
    return c.kind === "image" && c.assetId ? c.assetId : null;
  });
  const colours = useMemo(() => {
    const p = palette ? app.library.get(palette)?.palette : null;
    return p ? p.swatches.slice(0, 8).map((s) => s.hex) : [];
  }, [palette, app]);
  return (
    <>
      <button
        ref={ref}
        type="button"
        className={className}
        style={{
          ...(className.includes("rainbow") && !className.includes(" on")
            ? {}
            : { background: value }),
          ...(size ? { width: size, height: size } : {}),
        }}
        aria-label={`${label}: ${value}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      <Popover
        open={open}
        anchor={ref}
        onClose={() => setOpen(false)}
        label={label}
        className="picker-pop"
        align="center"
      >
        {open && (
          <ColorPicker
            value={value}
            onChange={onChange}
            palette={colours}
            alpha={alpha}
            label={label}
          />
        )}
      </Popover>
    </>
  );
}

export const BackgroundTray = memo(function BackgroundTray({ bare = false }: { bare?: boolean }) {
  const app = useApp();
  const zh = useZh();
  const fill = useScene((s) => s.scene.background.fill);
  const grain = useScene((s) => s.scene.background.grain.amount);
  const contentId = useScene((s) =>
    s.scene.content.kind === "image" ? s.scene.content.assetId : null,
  );
  const hasContent = useUi((s) => s.hasContent);
  useUi((s) => s.assetsVersion);
  const palette = contentId ? (app.library.get(contentId)?.palette ?? null) : null;
  const [tab, setTab] = useState<BgTab>(() => tabFor(fill));
  const [allGradients, setAllGradients] = useState(false);
  const [adjust, setAdjust] = useState(false);
  const gradientish = ["linear", "radial", "conic", "mesh", "auto"].includes(fill.kind);
  const lastFill = useRef(fill);
  useEffect(() => {
    // Follow style changes that move the fill to another tab.
    if (lastFill.current !== fill) {
      const p = presetFor(fill);
      if (!p || !FEATURED.includes(p.id) || tab !== "gradient") {
        const t = tabFor(fill);
        if (t !== tab && fill.kind !== "auto") setTab(t);
      }
      lastFill.current = fill;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fill]);

  const setFill = (f: BackgroundFill, grainAmt?: number) => {
    app.store.update((s) => ({
      ...s,
      background: {
        fill: f,
        grain:
          grainAmt === undefined ? s.background.grain : { ...s.background.grain, amount: grainAmt },
      },
    }));
  };
  const pickPreset = (b: BackgroundPreset) => setFill(b.fill, b.grain.amount);

  const list =
    tab === "gradient"
      ? [
          ...FEATURED.map((id) => getBackgroundPreset(id)!).filter(Boolean),
          ...(allGradients ||
          GRADIENT_PRESETS.some((g) => !FEATURED.includes(g.id) && sameFill(g.fill, fill))
            ? GRADIENT_PRESETS.filter((g) => !FEATURED.includes(g.id))
            : []),
        ]
      : tab === "mesh"
        ? MESH_PRESETS
        : tab === "solid"
          ? BACKGROUND_PRESETS.filter((b) => b.group === "solid")
          : [];

  const autoStyles = [
    { style: "mesh" as const, label: zh ? "截图网格渐变" : "Mesh from your shot" },
    { style: "linear" as const, label: zh ? "截图线性渐变" : "Gradient from your shot" },
    { style: "soft" as const, label: zh ? "截图柔和配色" : "Soft colour from your shot" },
  ];
  const dots = palette
    ? [...palette.swatches]
        .sort((a, b) => b.lch.C * Math.sqrt(b.weight) - a.lch.C * Math.sqrt(a.weight))
        .slice(0, 3)
        .map((s) => s.hex)
    : ["var(--sc-line-strong)", "var(--sc-line)", "var(--sc-well-hover)"];

  const uploadBg = () =>
    openFilePicker(async (f) => {
      try {
        const img = await importImage(f);
        app.library.add(img);
        void app.db?.assets
          .put({
            id: img.id,
            blob: img.blob,
            mime: img.mime,
            width: img.width,
            height: img.height,
            role: "background",
            createdAt: Date.now(),
          })
          .catch(() => undefined);
        setFill({
          kind: "image",
          assetId: img.id,
          fit: "cover",
          blur: 0,
          tint: 0,
          focusX: 0.5,
          focusY: 0.5,
        });
        app.ui.set((u) => ({ assetsVersion: u.assetsVersion + 1 }));
      } catch {
        app.toast({
          kind: "error",
          title: zh ? "无法使用该图片" : "Couldn't use that image",
          detail: zh ? "请使用 PNG、JPEG 或 WebP 图片。" : "Try PNG, JPEG or WebP.",
          prose: true,
        });
      }
    });

  return (
    <section className="tray" aria-labelledby="t-bg" data-testid="background-tray">
      {!bare && (
        <div className="tray-head">
          <h2 id="t-bg">
            {zh ? "背景" : "Background"}
            <OverrideDot group="background" />
          </h2>
          <OverrideReset group="background">
            <span className="meta">{bgName(fill, zh)}</span>
          </OverrideReset>
        </div>
      )}
      <div className="auto-row">
        <div className="dots" aria-hidden="true">
          {dots.map((c, i) => (
            <i key={i} style={{ background: c }} />
          ))}
        </div>
        <div className="txt">
          {zh ? "从截图取色" : "From your shot"}
          <small>
            {hasContent && palette
              ? zh
                ? `提取了 ${dots.length} 种颜色`
                : `${dots.length} colours picked`
              : zh
                ? "请先导入图片"
                : "Paste an image to unlock"}
          </small>
        </div>
        {hasContent && palette && (
          <div className="sws">
            {autoStyles.map((a) => {
              const on = fill.kind === "auto" && fill.style === a.style;
              return (
                <Swatch
                  key={a.style}
                  fill={{ kind: "auto", style: a.style, variant: on ? fill.variant : 0 }}
                  label={
                    on
                      ? `${a.label}${zh ? "（再次点击换一组）" : " (click again for another mix)"}`
                      : a.label
                  }
                  on={on}
                  palette={palette}
                  onClick={() =>
                    setFill(
                      {
                        kind: "auto",
                        style: a.style,
                        variant: on && fill.kind === "auto" ? (fill.variant + 1) % 6 : 0,
                      },
                      0,
                    )
                  }
                />
              );
            })}
          </div>
        )}
      </div>
      <Segmented<BgTab>
        label={zh ? "背景类型" : "Background type"}
        role="tablist"
        value={tab}
        onChange={setTab}
        style={{ marginBottom: 12 }}
        options={[
          { value: "gradient", label: zh ? "渐变" : "Gradient" },
          { value: "mesh", label: zh ? "网格" : "Mesh" },
          { value: "solid", label: zh ? "纯色" : "Solid" },
          { value: "image", label: zh ? "图片" : "Image" },
        ]}
      />
      {tab !== "image" ? (
        <div className="swatches" role="group" aria-label={zh ? "背景色板" : `${tab} backgrounds`}>
          {list.map((b) => (
            <Swatch
              key={b.id}
              fill={b.fill}
              label={
                // Two backgrounds share a name (Sherbet mesh and gradient): say which (P2-30).
                list.filter((o) => o.label === b.label).length > 1
                  ? `${b.label} ${b.fill.kind === "mesh" ? "mesh" : "gradient"}`
                  : b.label
              }
              on={sameFill(b.fill, fill)}
              onClick={() => pickPreset(b)}
            />
          ))}
          {tab === "solid" && (
            <>
              <Swatch
                fill={{ kind: "none" }}
                label={zh ? "透明" : "Transparent"}
                on={fill.kind === "none"}
                onClick={() => setFill({ kind: "none" })}
              />
              <ColourButton
                className={`sw add rainbow${fill.kind === "solid" && !presetFor(fill) ? " on" : ""}`}
                value={fill.kind === "solid" ? fill.color : "#ff8fab"}
                label={zh ? "自定义颜色" : "Custom colour"}
                onChange={(c) =>
                  app.store.update(
                    (s) => ({
                      ...s,
                      background: { ...s.background, fill: { kind: "solid", color: c } },
                    }),
                    { coalesce: "bg-solid" },
                  )
                }
              />
            </>
          )}
        </div>
      ) : (
        <div className="wall-grid" role="group" aria-label={zh ? "背景图片" : "Wallpapers"}>
          {WALLPAPER_PRESETS.map((w) => {
            const id = w.fill.kind === "image" ? w.fill.assetId.slice(8) : "";
            const on =
              fill.kind === "image" && w.fill.kind === "image" && fill.assetId === w.fill.assetId;
            return (
              <button
                key={w.id}
                type="button"
                className={`wall${on ? " on" : ""}`}
                style={{ backgroundImage: `url(/backgrounds/thumbs/${id}.webp)` }}
                aria-label={w.label}
                aria-pressed={on}
                title={w.label}
                onClick={() =>
                  setFill(
                    fill.kind === "image" && on
                      ? fill
                      : { ...(w.fill as Extract<BackgroundFill, { kind: "image" }>) },
                    0,
                  )
                }
              />
            );
          })}
          <button type="button" className="wall upload" onClick={uploadBg}>
            <span style={{ display: "grid", placeItems: "center", gap: 2 }}>
              <Icon name="upload" size="sm" />
              {zh ? "上传" : "Upload"}
            </span>
          </button>
        </div>
      )}
      {fill.kind === "image" && <ImageDetails fill={fill} />}
      <div
        style={{ display: "flex", justifyContent: "space-between", marginTop: 8, marginBottom: -4 }}
      >
        {tab === "gradient" && list.length <= FEATURED.length ? (
          <button type="button" className="link quiet" onClick={() => setAllGradients(true)}>
            {zh ? "更多渐变" : "More gradients"}
          </button>
        ) : (
          <span />
        )}
        {fill.kind !== "none" && (
          <button
            type="button"
            className="link quiet"
            aria-expanded={adjust}
            onClick={() => setAdjust((a) => !a)}
          >
            <Icon name="sliders" size="xs" />{" "}
            {gradientish
              ? adjust
                ? zh
                  ? "完成编辑"
                  : "Done editing"
                : zh
                  ? "编辑渐变"
                  : "Edit gradient"
              : adjust
                ? zh
                  ? "收起调整"
                  : "Hide adjustments"
                : zh
                  ? "调整"
                  : "Adjust"}
          </button>
        )}
      </div>
      {adjust &&
        (gradientish ? (
          <GradientEditor fill={fill} grain={grain} palette={palette} />
        ) : (
          <BackgroundDetails fill={fill} grain={grain} />
        ))}
    </section>
  );
});

function ImageDetails({ fill }: { fill: Extract<BackgroundFill, { kind: "image" }> }) {
  const app = useApp();
  const zh = useZh();
  return (
    <div style={{ marginTop: 10 }}>
      <Slider
        label={zh ? "背景模糊" : "Blur"}
        value={fill.blur}
        min={0}
        max={80}
        onChange={(v) => app.set(["background", "fill", "blur"], v)}
      />
      <Slider
        label={zh ? "明暗" : "Tint"}
        value={fill.tint}
        min={-1}
        max={1}
        step={0.05}
        centered
        format={(v) => (v === 0 ? "0" : v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2))}
        valueText={(v) =>
          zh
            ? v < 0
              ? "加深"
              : v > 0
                ? "提亮"
                : "无"
            : v < 0
              ? "darker"
              : v > 0
                ? "lighter"
                : "none"
        }
        onChange={(v) => app.set(["background", "fill", "tint"], v)}
      />
    </div>
  );
}

function BackgroundDetails({ fill, grain }: { fill: BackgroundFill; grain: number }) {
  const app = useApp();
  const zh = useZh();
  const set = (path: (string | number)[], v: unknown, key?: string) => app.set(path, v, key);
  return (
    <div style={{ marginTop: 10 }}>
      {fill.kind !== "none" && (
        <Slider
          label={zh ? "颗粒" : "Grain"}
          value={Math.round(grain * 100)}
          min={0}
          max={100}
          onChange={(v) => set(["background", "grain", "amount"], v / 100, "grain")}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Layout (padding, corners, shadow, border, inset, 3D tilt)
// ---------------------------------------------------------------------------

const SHADOWS: { id: string; label: string; icon: IconName }[] = [
  { id: "none", label: "None", icon: "shNone" },
  { id: "soft", label: "Soft", icon: "shSoft" },
  { id: "float", label: "Float", icon: "shFloat" },
  { id: "deep", label: "Deep", icon: "shDeep" },
  { id: "solid", label: "Solid", icon: "shSolid" },
  { id: "glow", label: "Glow", icon: "shGlow" },
];

const PAD_STOPS = [
  { value: 0 },
  { value: 40, label: "S" },
  { value: 80, label: "M" },
  { value: 120, label: "L" },
  { value: 160, label: "XL" },
];
const RADIUS_STOPS = [
  { value: 0 },
  { value: 12, label: "Soft" },
  { value: 24, label: "Round" },
  { value: 48 },
];
const padName = (v: number) =>
  v === 0
    ? "no padding"
    : v < 60
      ? "small padding"
      : v < 100
        ? "medium padding"
        : v < 140
          ? "large padding"
          : "extra large padding";

const ANCHOR_GRID: CanvasAnchor[] = [
  "top-left",
  "top",
  "top-right",
  "left",
  "center",
  "right",
  "bottom-left",
  "bottom",
  "bottom-right",
];
const anchorLabels = ["左上", "顶部", "右上", "左侧", "居中", "右侧", "左下", "底部", "右下"];

/** Fit (fixed and ratio sizes), a 3x3 position grid and how far the card bleeds off the edge. */
export function PositionControls() {
  const app = useApp();
  const zh = useZh();
  const anchorName = (a: CanvasAnchor) =>
    zh ? anchorLabels[ANCHOR_GRID.indexOf(a)] : a === "center" ? "Centre" : a.replace("-", " ");
  const canvas = useScene((s) => s.scene.canvas);
  const anchor = canvas.anchor ?? "center";
  const bleed = canvas.bleed ?? 0;
  const sized = canvas.size.kind !== "auto";
  const onGridKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = ANCHOR_GRID.indexOf(anchor);
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const col = i % 3;
    if ((d === 1 && col === 2) || (d === -1 && col === 0)) return;
    const next = ANCHOR_GRID[i + d];
    if (!next) return;
    app.set(["canvas", "anchor"], next);
    app.announce(`${zh ? "位置" : "Position"}: ${anchorName(next)}`);
    // React clears currentTarget once the handler returns: keep the grid for the next frame.
    const grid = e.currentTarget;
    focusNextFrame(() => grid.querySelector<HTMLButtonElement>(`[data-anchor="${next}"]`));
  };
  return (
    <div className="position" data-testid="position">
      <div className="sub" style={{ marginTop: 14 }}>
        {zh ? "位置" : "Position"}
      </div>
      <div className="position-row">
        <div
          className="pos-grid"
          role="radiogroup"
          aria-label={zh ? "位置" : "Position"}
          onKeyDown={onGridKey}
        >
          {ANCHOR_GRID.map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              data-anchor={a}
              aria-checked={anchor === a}
              aria-label={anchorName(a)}
              title={anchorName(a)}
              tabIndex={anchor === a ? 0 : -1}
              className={`pos-cell${anchor === a ? " on" : ""}`}
              onClick={() => app.set(["canvas", "anchor"], a)}
            >
              <i />
            </button>
          ))}
        </div>
        <div className="position-side">
          {sized ? (
            <>
              <span className="side-label">{zh ? "适配" : "Fit"}</span>
              <Segmented
                label={zh ? "适配" : "Fit"}
                value={canvas.fit ?? "auto"}
                onChange={(v) => app.set(["canvas", "fit"], v)}
                options={[
                  {
                    value: "auto",
                    label: zh ? "智能" : "Smart",
                    title: zh ? "放大画面以减少留白" : "Fills empty bands by growing the card",
                  },
                  {
                    value: "contain",
                    label: zh ? "完整" : "Contain",
                    title: zh ? "完整显示图片" : "Always fully visible",
                  },
                  {
                    value: "fill",
                    label: zh ? "填满" : "Fill",
                    title: zh ? "填满画布，裁去超出的部分" : "Fills the canvas, bleeding the rest",
                  },
                ]}
              />
            </>
          ) : (
            <p className="side-note">
              {anchor === "center"
                ? zh
                  ? "选择边缘位置后可调整出界比例。"
                  : "Pick an edge to let the card run off it."
                : zh
                  ? `已定位至${anchorName(anchor)}`
                  : `Anchored ${anchorName(anchor)}.`}
            </p>
          )}
        </div>
      </div>
      <Slider
        label={zh ? "出界比例" : "Bleed"}
        value={Math.round(bleed * 100)}
        min={0}
        max={60}
        disabled={anchor === "center"}
        stops={[
          { value: 0 },
          { value: 20, label: zh ? "少量" : "Peek" },
          { value: 40, label: zh ? "较多" : "Deep" },
        ]}
        format={(v) => `${Math.round(v)}%`}
        valueText={(v) =>
          zh
            ? `出界 ${Math.round(v)}%`
            : v === 0
              ? "no bleed"
              : `${Math.round(v)} percent off the edge`
        }
        onChange={(v) => app.set(["canvas", "bleed"], v / 100)}
      />
      {anchor === "center" && sized && (
        <p className="note">
          {zh
            ? "画面会从所选位置的对侧伸出画布。"
            : "Bleed runs the card off the edge opposite its position."}
        </p>
      )}
    </div>
  );
}

/**
 * Caption card: a headline and subhead set above the screenshot. On by default
 * for tall canvases with landscape shots; also editable on the stage.
 */
export function CaptionControls() {
  const app = useApp();
  const zh = useZh();
  const cap = useScene((s) => s.scene.caption);
  const on = !!cap?.enabled;
  return (
    <div className="caption-controls" data-testid="caption-controls">
      <div className="toggle-row">
        <span className="label">
          {zh ? "画面标题" : "Caption"}
          <small>
            {zh
              ? "在截图上方添加标题，可在画布上点击编辑。"
              : "A headline above the screenshot. Click it on the canvas to edit."}
          </small>
        </span>
        <Switch
          checked={on}
          label={zh ? "画面标题" : "Caption"}
          onChange={(v) => {
            app.setCaption({ enabled: v });
            app.announce(zh ? (v ? "已显示标题" : "已隐藏标题") : v ? "Caption on" : "Caption off");
          }}
        />
      </div>
      {on && cap && (
        <div className="caption-fields">
          <label className="input">
            <span className="sr-only">{zh ? "主标题" : "Caption headline"}</span>
            <input
              value={cap.headline}
              placeholder={zh ? "主标题" : "Headline"}
              data-testid="caption-headline"
              onChange={(e) => app.setCaption({ headline: e.target.value }, "caption:headline")}
              onKeyDown={(e) => e.stopPropagation()}
            />
          </label>
          <label className="input">
            <span className="sr-only">{zh ? "副标题" : "Caption subhead"}</span>
            <input
              value={cap.subhead}
              placeholder={zh ? "副标题（选填）" : "Subhead (optional)"}
              data-testid="caption-subhead"
              onChange={(e) => app.setCaption({ subhead: e.target.value }, "caption:subhead")}
              onKeyDown={(e) => e.stopPropagation()}
            />
          </label>
          <div className="caption-row">
            <Segmented
              label={zh ? "标题字体" : "Caption font"}
              value={cap.font}
              onChange={(font) => app.setCaption({ font })}
              options={[
                { value: "display", label: zh ? "展示体" : "Display" },
                { value: "sans", label: zh ? "无衬线" : "Sans" },
              ]}
            />
            <Segmented
              label={zh ? "标题对齐" : "Caption alignment"}
              value={cap.align}
              onChange={(align) => app.setCaption({ align })}
              options={[
                {
                  value: "center",
                  label: "",
                  icon: <Icon name="alignCenter" size="sm" />,
                  title: zh ? "居中" : "Centre",
                },
                {
                  value: "left",
                  label: "",
                  icon: <Icon name="alignLeft" size="sm" />,
                  title: zh ? "左对齐" : "Left",
                },
              ]}
            />
            <ColourButton
              className={`colour-dot${cap.color === "auto" ? " auto" : ""}`}
              value={cap.color === "auto" ? "#2a1f1a" : cap.color}
              label={zh ? "标题颜色" : "Caption colour"}
              onChange={(c) => app.setCaption({ color: c }, "caption:color")}
            />
          </div>
          <Slider
            label={zh ? "文字大小" : "Text size"}
            value={Math.round(cap.size * 100)}
            min={70}
            max={140}
            stops={[{ value: 100, label: "1×" }]}
            format={(v) => `${Math.round(v)}%`}
            onChange={(v) => app.setCaption({ size: v / 100 }, "caption:size")}
          />
          {cap.color !== "auto" && (
            <button
              type="button"
              className="link quiet"
              onClick={() => app.setCaption({ color: "auto" })}
            >
              {zh ? "匹配背景" : "Match the background"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export const LayoutTray = memo(function LayoutTray({ bare = false }: { bare?: boolean }) {
  const app = useApp();
  const zh = useZh();
  const padding = useScene((s) => s.scene.canvas.padding);
  const isImage = useScene((s) => s.scene.content.kind === "image");
  const mode = useUi((s) => s.mode);
  const card = useScene((s) => s.scene.card);
  const style = useScene((s) => s.scene.meta.stylePresetId);
  const custom = useUi((s) => s.customPresets);
  const [tilt, setTilt] = useState(false);
  const frame = resolveFrame(card.frame.id);
  const usesRadius = frame ? frame.kind.usesCardRadius !== false : true;
  const supportsInset = frame ? frame.kind.supportsInset !== false : true;
  const t = card.tilt;
  const tilted = t.rotateX !== 0 || t.rotateY !== 0 || t.rotateZ !== 0;
  const strength = Math.round(card.shadow.strength * 50);

  const reset = () => {
    const patch = style
      ? (getStylePreset(style)?.patch ?? custom.find((p) => p.id === style)?.patch)
      : undefined;
    if (!patch) return;
    app.store.update((s) => ({
      ...s,
      canvas: {
        ...s.canvas,
        padding: patch.canvas?.padding ?? s.canvas.padding,
        anchor: patch.canvas?.anchor ?? "center",
        bleed: patch.canvas?.bleed ?? 0,
      },
      card: {
        ...s.card,
        radius: patch.card?.radius ?? s.card.radius,
        shadow: { ...s.card.shadow, ...patch.card?.shadow },
        border: { ...s.card.border, ...patch.card?.border },
        inset: { ...s.card.inset, ...patch.card?.inset },
        tilt: { ...s.card.tilt, ...patch.card?.tilt },
        transform: { ...s.card.transform, ...patch.card?.transform },
      },
    }));
    app.announce(`${zh ? "布局已重置为" : "Layout reset to"} ${styleName(style, custom)}`);
  };

  const setTiltPreset = (x: number, y: number, z: number) =>
    app.store.update((s) => ({
      ...s,
      card: { ...s.card, tilt: { ...s.card.tilt, rotateX: x, rotateY: y, rotateZ: z } },
    }));

  return (
    <section className="tray" aria-labelledby="t-layout" data-testid="layout-tray">
      {!bare && (
        <div className="tray-head">
          <h2 id="t-layout">
            {zh ? "布局" : "Layout"}
            <OverrideDot group="layout" />
          </h2>
          <OverrideReset group="layout">
            <button type="button" className="link quiet" onClick={reset}>
              {zh ? "重置" : "Reset"}
            </button>
          </OverrideReset>
        </div>
      )}
      <Slider
        label={zh ? "留白" : "Padding"}
        value={padding}
        min={0}
        max={160}
        typedMax={400}
        stops={PAD_STOPS}
        valueText={(v) => (zh ? `留白 ${Math.round(v)}` : `${Math.round(v)}, ${padName(v)}`)}
        onChange={(v) => app.set(["canvas", "padding"], v)}
      />
      <Slider
        label={zh ? "圆角" : "Corners"}
        value={card.radius}
        min={0}
        max={48}
        typedMax={200}
        stops={
          zh
            ? [
                { value: 0 },
                { value: 12, label: "微圆" },
                { value: 24, label: "圆润" },
                { value: 48 },
              ]
            : RADIUS_STOPS
        }
        disabled={!usesRadius}
        onChange={(v) => app.set(["card", "radius"], v)}
      />
      {!usesRadius && (
        <p className="note">
          {zh ? "圆角由设备外框决定。" : "Corners are set by the device frame."}
        </p>
      )}
      {isImage && <PositionControls />}
      {isImage && mode === "screenshot" && <CaptionControls />}
      <div className="sub" style={{ marginTop: 14 }}>
        {zh ? "阴影" : "Shadow"}
      </div>
      <div className="opts" role="radiogroup" aria-label={zh ? "阴影" : "Shadow"}>
        {SHADOWS.map((s) => {
          const on = card.shadow.preset === s.id || (s.id === "none" && card.shadow.strength === 0);
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`opt${on ? " on" : ""}`}
              onClick={() =>
                app.store.update((sc) => ({
                  ...sc,
                  card: {
                    ...sc.card,
                    shadow: {
                      ...sc.card.shadow,
                      preset: s.id,
                      strength:
                        s.id === "none" ? sc.card.shadow.strength : sc.card.shadow.strength || 1,
                    },
                  },
                }))
              }
            >
              <Icon name={s.icon} />
              {zh
                ? ({
                    none: "无",
                    soft: "柔和",
                    float: "悬浮",
                    deep: "深邃",
                    solid: "硬影",
                    glow: "光晕",
                  }[s.id] ?? s.label)
                : s.label}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 6 }}>
        <Slider
          label={zh ? "强度" : "Strength"}
          value={strength}
          min={0}
          max={100}
          disabled={card.shadow.preset === "none"}
          onChange={(v) => app.set(["card", "shadow", "strength"], v / 50)}
        />
      </div>
      <div className="toggle-row">
        <span className="label" id="lbl-border">
          {zh ? "描边" : "Border"}
        </span>
        <ColourButton
          value={card.border.color}
          alpha
          label={zh ? "描边颜色" : "Border colour"}
          onChange={(c) => app.set(["card", "border", "color"], c, "border-color")}
        />
        <Switch
          checked={card.border.width > 0}
          label={zh ? "描边" : "Border"}
          onChange={(v) => app.set(["card", "border", "width"], v ? 10 : 0)}
        />
      </div>
      {card.border.width > 0 && (
        <Slider
          label={zh ? "宽度" : "Width"}
          value={card.border.width}
          min={1}
          max={40}
          onChange={(v) => app.set(["card", "border", "width"], v, "border-width")}
        />
      )}
      <div className="toggle-row">
        <span className="label">{zh ? "内衬" : "Inset plate"}</span>
        {card.inset.width > 0 && supportsInset && (
          <ColourButton
            value={card.inset.color === "auto" ? "#ffffff" : card.inset.color}
            label={zh ? "内衬颜色" : "Inset colour"}
            onChange={(c) => app.set(["card", "inset", "color"], c, "inset-color")}
          />
        )}
        <Switch
          checked={card.inset.width > 0 && supportsInset}
          label={zh ? "内衬" : "Inset plate"}
          disabled={!supportsInset}
          onChange={(v) => app.set(["card", "inset", "width"], v ? 24 : 0)}
        />
      </div>
      {card.inset.width > 0 && supportsInset && (
        <>
          <Slider
            label={zh ? "内衬宽度" : "Plate"}
            value={card.inset.width}
            min={4}
            max={120}
            onChange={(v) => app.set(["card", "inset", "width"], v, "inset-width")}
          />
          {card.inset.color !== "auto" && (
            <button
              type="button"
              className="link quiet"
              style={{ marginLeft: 80 }}
              onClick={() => app.set(["card", "inset", "color"], "auto")}
            >
              {zh ? "匹配截图边缘" : "Match the screenshot’s edge"}
            </button>
          )}
        </>
      )}
      <div className="hr" />
      <button
        type="button"
        className="disclosure"
        aria-expanded={tilt}
        aria-controls="tilt-panel"
        onClick={() => setTilt((o) => !o)}
      >
        {zh ? "3D 透视与位置" : "3D tilt & position"}
        <span className="meta">
          {tilted
            ? `${Math.round(t.rotateX)}° · ${Math.round(t.rotateY)}°${t.rotateZ ? ` · ${Math.round(t.rotateZ)}°` : ""}`
            : zh
              ? "平面"
              : "flat"}
          <Icon name="chevronDown" size="sm" />
        </span>
      </button>
      {tilt && (
        <div id="tilt-panel" style={{ paddingTop: 2 }}>
          <div
            className="opts"
            style={{ gridTemplateColumns: "repeat(4, minmax(0,1fr))", marginBottom: 6 }}
          >
            {(
              [
                ["Flat", 0, 0, 0],
                ["Left", 8, -18, 0],
                ["Right", 8, 18, 0],
                ["Lean", 24, 0, 0],
              ] as const
            ).map(([label, x, y, z]) => {
              const on = t.rotateX === x && t.rotateY === y && t.rotateZ === z;
              return (
                <button
                  key={label}
                  type="button"
                  className={`opt${on ? " on" : ""}`}
                  style={{ height: 40 }}
                  aria-pressed={on}
                  onClick={() => setTiltPreset(x, y, z)}
                >
                  <Icon name={label === "Flat" ? "rect" : "cube"} size="sm" />
                  {zh ? { Flat: "平面", Left: "向左", Right: "向右", Lean: "倾斜" }[label] : label}
                </button>
              );
            })}
          </div>
          <Slider
            label={zh ? "俯仰 X" : "Tilt X"}
            value={t.rotateX}
            min={-45}
            max={45}
            centered
            format={(v) => `${Math.round(v)}°`}
            onChange={(v) => app.set(["card", "tilt", "rotateX"], v)}
          />
          <Slider
            label={zh ? "偏转 Y" : "Tilt Y"}
            value={t.rotateY}
            min={-45}
            max={45}
            centered
            format={(v) => `${Math.round(v)}°`}
            onChange={(v) => app.set(["card", "tilt", "rotateY"], v)}
          />
          <Slider
            label={zh ? "旋转" : "Rotate"}
            value={t.rotateZ}
            min={-30}
            max={30}
            centered
            format={(v) => `${Math.round(v)}°`}
            onChange={(v) => app.set(["card", "tilt", "rotateZ"], v)}
          />
          <Slider
            label={zh ? "透视" : "Depth"}
            value={t.perspective}
            min={1.2}
            max={10}
            step={0.1}
            disabled={!tilted}
            format={(v) => v.toFixed(1)}
            valueText={(v) => `${zh ? "相机距离" : "camera distance"} ${v.toFixed(1)}`}
            onChange={(v) => app.set(["card", "tilt", "perspective"], v)}
          />
          <Slider
            label={zh ? "大小" : "Size"}
            value={Math.round(card.transform.scale * 100)}
            min={20}
            max={200}
            format={(v) => `${Math.round(v)}%`}
            onChange={(v) => app.set(["card", "transform", "scale"], v / 100)}
          />
          <Slider
            label={zh ? "水平移动" : "Move X"}
            value={Math.round(card.transform.offsetX * 100)}
            min={-50}
            max={50}
            centered
            format={(v) => `${Math.round(v)}`}
            onChange={(v) => app.set(["card", "transform", "offsetX"], v / 100)}
          />
          <Slider
            label={zh ? "垂直移动" : "Move Y"}
            value={Math.round(card.transform.offsetY * 100)}
            min={-50}
            max={50}
            centered
            format={(v) => `${Math.round(v)}`}
            onChange={(v) => app.set(["card", "transform", "offsetY"], v / 100)}
          />
        </div>
      )}
    </section>
  );
});

// ---------------------------------------------------------------------------
// Frame
// ---------------------------------------------------------------------------

export const FRAMES: { id: string; label: string; short: string; icon: IconName }[] = [
  { id: "none", label: "No frame", short: "None", icon: "frameNone" },
  { id: "macos", label: "macOS window", short: "macOS", icon: "frameMac" },
  { id: "browser", label: "Browser", short: "Browser", icon: "frameBrowser" },
  { id: "phone", label: "Phone", short: "Phone", icon: "framePhone" },
  { id: "tablet", label: "Tablet", short: "Tablet", icon: "frameTablet" },
  { id: "laptop", label: "Laptop", short: "Laptop", icon: "frameLaptop" },
  {
    id: "canvas",
    label: "Design canvas",
    short: "Canvas",
    icon: "frameCanvas",
  },
];

export const FrameTray = memo(function FrameTray({
  bare = false,
  deviceOnly = false,
}: {
  bare?: boolean;
  deviceOnly?: boolean;
}) {
  const app = useApp();
  const zh = useZh();
  const frameTitles: Record<string, string> = {
    none: "无",
    macos: "macOS",
    browser: "浏览器",
    phone: "手机",
    tablet: "平板",
    laptop: "笔记本",
    canvas: "画布",
  };
  const frame = useScene((s) => s.scene.card.frame);
  const frames = deviceOnly
    ? FRAMES.filter((item) => ["phone", "tablet", "laptop"].includes(item.id))
    : FRAMES;
  const device = ["phone", "tablet", "laptop"].includes(frame.id);
  // Phones and tablets follow the screenshot's shape until a side is picked.
  const held = useScene((s) =>
    s.scene.card.frame.id === "phone" || s.scene.card.frame.id === "tablet"
      ? (s.scene.card.frame.orientation ??
        layoutScene(s.scene, app.library).card.frame?.geometry.orientation ??
        "portrait")
      : null,
  );
  const label = FRAMES.find((f) => f.id === frame.id)?.label ?? frame.id;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = frames.findIndex((f) => f.id === frame.id);
    const next = frames[(Math.max(0, i) + d + frames.length) % frames.length]!;
    app.setFrame(next.id);
    // React clears currentTarget once the handler returns: keep the row for the next frame.
    const row = e.currentTarget;
    focusNextFrame(() => row.querySelector<HTMLButtonElement>(`[data-frame="${next.id}"]`));
  };
  return (
    <section className="tray" aria-labelledby="t-frame" data-testid="frame-tray">
      {!bare && (
        <div className="tray-head">
          <h2 id="t-frame">
            {zh ? "设备外框" : "Frame"}
            <OverrideDot group="frame" />
          </h2>
          <OverrideReset group="frame">
            <span className="meta">
              {zh ? (frameTitles[frame.id] ?? label) : frame.id === "none" ? "None" : label}
            </span>
          </OverrideReset>
        </div>
      )}
      <div
        className="frames"
        role="radiogroup"
        aria-label={zh ? "设备外框" : "Frame"}
        onKeyDown={onKey}
      >
        {frames.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            data-frame={f.id}
            aria-checked={frame.id === f.id}
            tabIndex={frame.id === f.id ? 0 : -1}
            className={`tile labelled${frame.id === f.id ? " on" : ""}`}
            aria-label={zh ? frameTitles[f.id] : f.label}
            title={zh ? frameTitles[f.id] : f.label}
            onClick={() => app.setFrame(f.id)}
          >
            <Icon name={f.icon} />
            <span className="tile-label" aria-hidden="true">
              {zh ? frameTitles[f.id] : f.short}
            </span>
          </button>
        ))}
      </div>
      {frame.id !== "none" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 8,
            marginTop: 10,
          }}
        >
          <Segmented
            label={zh ? "外框主题" : "Frame theme"}
            className="theme-seg"
            value={frame.theme}
            onChange={(v) => app.set(["card", "frame", "theme"], v)}
            options={[
              {
                value: "auto",
                label: zh ? "自动" : "Auto",
                icon: <Icon name="sparkle" size="xs" />,
                title: zh
                  ? "跟随截图明暗调整窗口"
                  : "Matches your screenshot: dark apps get a dark window",
              },
              { value: "light", label: zh ? "浅色" : "Light", icon: <Icon name="sun" size="xs" /> },
              { value: "dark", label: zh ? "深色" : "Dark", icon: <Icon name="moon" size="xs" /> },
            ]}
          />
          {frame.id === "macos" && (
            <label className="input">
              <span className="sr-only">{zh ? "窗口标题" : "Window title"}</span>
              <input
                placeholder={zh ? "窗口标题" : "Window title"}
                value={frame.title}
                onChange={(e) => app.set(["card", "frame", "title"], e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
          )}
          {frame.id === "canvas" && (
            <label className="input">
              <span className="sr-only">{zh ? "画框名称" : "Frame name"}</span>
              <input
                placeholder={zh ? "画框 1" : "Frame 1"}
                value={frame.title}
                onChange={(e) => app.set(["card", "frame", "title"], e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
          )}
          {frame.id === "browser" && (
            <label className="input">
              <span className="sr-only">{zh ? "地址栏网址" : "Address bar URL"}</span>
              <input
                placeholder="yoursite.com"
                value={frame.url}
                onChange={(e) => app.set(["card", "frame", "url"], e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
              />
            </label>
          )}
          {held && (
            <Segmented
              label={zh ? "设备方向" : "Orientation"}
              className="theme-seg"
              value={held}
              onChange={(v) => app.set(["card", "frame", "orientation"], v)}
              options={[
                {
                  value: "portrait",
                  label: zh ? "竖屏" : "Portrait",
                  icon: <Icon name="framePhone" size="xs" />,
                  title: zh ? "竖向放置设备" : "Hold the device upright",
                },
                {
                  value: "landscape",
                  label: zh ? "横屏" : "Landscape",
                  icon: <Icon name="framePhone" size="xs" style={{ rotate: "90deg" }} />,
                  title: zh ? "横向放置设备" : "Turn the device sideways",
                },
              ]}
            />
          )}
          {device && (
            <Segmented
              label={zh ? "摄像头" : "Camera"}
              value={frame.camera === false ? "none" : "dot"}
              onChange={(v) => app.set(["card", "frame", "camera"], v === "dot")}
              options={[
                { value: "dot", label: zh ? "摄像头" : "Camera" },
                { value: "none", label: zh ? "隐藏" : "None" },
              ]}
            />
          )}
        </div>
      )}
      {frame.id === "canvas" && (
        <div className="toggle-row" style={{ marginTop: 4 }}>
          <span className="label">{zh ? "显示像素尺寸" : "Show pixel size"}</span>
          <Switch
            checked={frame.sizeTag !== false}
            label={zh ? "显示像素尺寸" : "Show pixel size"}
            onChange={(v) => app.set(["card", "frame", "sizeTag"], v)}
          />
        </div>
      )}
      {frame.id === "macos" && (
        <div className="toggle-row" style={{ marginTop: 4 }}>
          <span className="label">{zh ? "彩色窗口按钮" : "Colour window buttons"}</span>
          <Switch
            checked={frame.lights !== "mono"}
            label={zh ? "彩色窗口按钮" : "Colour window buttons"}
            onChange={(v) => app.set(["card", "frame", "lights"], v ? "color" : "mono")}
          />
        </div>
      )}
    </section>
  );
});

// ---------------------------------------------------------------------------
// Inspector
// ---------------------------------------------------------------------------

const jumpTargets = [
  ["t-frame", "设备", "Frame"],
  ["t-bg", "背景", "Backdrop"],
  ["t-layout", "布局", "Layout"],
  ["t-motion", "动效", "Motion"],
] as const;

function InspectorNavigation() {
  const zh = useZh();
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("t-frame");
  useEffect(() => {
    const panel = nav.current?.closest<HTMLElement>(".inspector");
    if (!panel) return;
    const sync = () => {
      const y = nav.current!.getBoundingClientRect().bottom + 24;
      const sections = Array.from(
        panel.querySelectorAll<HTMLElement>("section[aria-labelledby]"),
      ).filter((el) => jumpTargets.some(([id]) => el.getAttribute("aria-labelledby") === id));
      const section =
        panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1
          ? sections.at(-1)
          : sections.filter((el) => el.getBoundingClientRect().top <= y).at(-1);
      if (section) setActive(section.getAttribute("aria-labelledby")!);
    };
    panel.addEventListener("scroll", sync);
    return () => panel.removeEventListener("scroll", sync);
  }, []);
  useEffect(() => onInspectorJump((target) => jump(target === "frame" ? "t-frame" : "t-bg")), []);
  function jump(id: string) {
    const row = nav.current;
    const panel = row?.closest<HTMLElement>(".inspector");
    const target = panel?.querySelector<HTMLElement>(`[aria-labelledby="${id}"]`);
    if (!panel || !row || !target) return;
    setActive(id);
    panel.scrollTop +=
      target.getBoundingClientRect().top - panel.getBoundingClientRect().top - row.offsetHeight;
    const heading = target.querySelector<HTMLElement>(`#${id}`);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  return (
    <nav
      ref={nav}
      className="inspector-navigation"
      aria-label={zh ? "属性快速定位" : "Inspector shortcuts"}
    >
      {jumpTargets.map(([id, cn, en]) => (
        <button
          key={id}
          type="button"
          aria-current={active === id ? "location" : undefined}
          aria-controls={id}
          onClick={() => jump(id)}
        >
          {zh ? cn : en}
        </button>
      ))}
    </nav>
  );
}

function ModeTrays() {
  const mode = useUi((s) => s.mode);
  const video = useScene((s) => isVideoScene(s.scene));
  if (mode === "code")
    return (
      <>
        <CodeTray />
        <ThemesTray />
        <WindowTray />
        <BackgroundTray />
        <LayoutTray />
        <MotionTray />
      </>
    );
  if (mode === "appstore")
    return (
      <>
        <SlideTray />
        <SetStylesTray />
        <SetTray />
        <HeadlineTray />
        <BackgroundTray />
        <FrameTray />
        <LayoutTray />
      </>
    );
  if (mode === "post")
    return (
      <>
        <PostTray />
        <PostStylesTray />
        <CardTray />
        <BackgroundTray />
        <LayoutTray />
        <MotionTray />
      </>
    );
  return (
    <>
      <div className="scene-inline">
        <StudioScenes compact />
      </div>
      {video && <MotionTray />}
      <FrameTray />
      <BackgroundTray />
      {!video && <ScreensTray />}
      <LayoutTray />
      {!video && <MotionTray />}
    </>
  );
}

export function Inspector() {
  const zh = useZh();
  const mode = useUi((s) => s.mode);
  const tool = useUi((s) => s.tool);
  const selection = useScene((s) => s.selection);
  const annotating = tool !== "select" || !!selection;
  return (
    <aside
      className="inspector"
      aria-label={
        annotating ? (zh ? "标注设置" : "Annotation settings") : zh ? "样式设置" : "Style settings"
      }
      data-testid="inspector"
    >
      {annotating ? (
        <div className="inspector-pane" key="ann">
          <AnnotationInspector />
        </div>
      ) : (
        <div className="inspector-pane" key="style">
          {mode === "screenshot" && <InspectorNavigation />}
          <BatchScope />
          <ModeTrays />
          <div className="foot-note" style={{ padding: "12px 16px 16px" }}>
            <a href={LICENSES_URL} target="_blank" rel="noopener noreferrer">
              {zh ? "开源许可" : "Licenses"}
            </a>{" "}
            · {zh ? "基于" : "Based on"}{" "}
            <a href={UPSTREAM_URL} target="_blank" rel="noopener noreferrer">
              btahir/shotcandy
            </a>{" "}
            ·{" "}
            <a href={MINDHOLT_HUB_URL} target="_blank" rel="noopener noreferrer">
              mindholt.com ↗
            </a>
          </div>
        </div>
      )}
    </aside>
  );
}
