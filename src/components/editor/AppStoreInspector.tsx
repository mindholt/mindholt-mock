"use client";
/**
 * App Store mode inspector: the set (size, orientation, flowing background,
 * device placement), set styles with live thumbnails, the selected slide
 * (screenshot, headline, subhead, order) and the headline style.
 */
import { memo, useMemo } from "react";
import {
  APPSTORE_SIZES,
  SET_MAX_SLIDES,
  SET_MIN_SLIDES,
  SET_STYLES,
  applyStylePatch,
  headlineLineCount,
  setCanvasSize,
  slideScene,
} from "@/engine";
import { useStore } from "@/lib/store";
import { Icon } from "../icons";
import { Segmented, Switch } from "../ui/controls";
import { Slider } from "../ui/Slider";
import { useApp, useScene, useUi } from "./context";
import { openFilePicker } from "./EmptyState";
import { ColourButton } from "./Inspector";
import { SceneThumb } from "./SceneThumb";
import { setStylePatch } from "@/engine/appstore/set";
import { useZh } from "./language";

const names: Record<string, string> = {
  "set-sherbet": "冰沙",
  "set-grape": "葡萄汽水",
  "set-mint": "薄荷",
  "set-aurora": "极光",
  "set-licorice": "甘草",
  "set-paper": "纸张",
  "set-editorial": "杂志",
  "set-nightfall": "夜幕",
  "set-signal": "信号橙",
};

function useSet() {
  const app = useApp();
  return useStore(app.sets.state, (s) => s);
}

export const SetTray = memo(function SetTray({ bare = false }: { bare?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const { set } = useSet();
  const size = setCanvasSize(set);
  const phones = APPSTORE_SIZES.filter((p) => p.id.includes("iphone"));
  const tablets = APPSTORE_SIZES.filter((p) => p.id.includes("ipad"));
  const pick = (id: string) => {
    const tablet = id.includes("ipad");
    app.sets.update({ sizePresetId: id });
    // Match the device frame to the size family.
    const f = app.scene.card.frame.id;
    if (tablet && f === "phone") app.set(["card", "frame", "id"], "tablet");
    if (!tablet && f === "tablet") app.set(["card", "frame", "id"], "phone");
  };
  const body = (
    <>
      <div
        className="size-grid"
        role="radiogroup"
        aria-label={zh ? "商店截图尺寸" : "App Store size"}
      >
        {[...phones, ...tablets].map((p) => {
          const on = set.sizePresetId === p.id;
          const dims = p.size.kind === "fixed" ? `${p.size.width}×${p.size.height}` : "";
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`size-opt${on ? " on" : ""}`}
              onClick={() => pick(p.id)}
            >
              <Icon name={p.id.includes("ipad") ? "frameTablet" : "framePhone"} size="sm" />
              <b>{p.label.replace('"', "″")}</b>
              <span className="mono">{dims}</span>
            </button>
          );
        })}
      </div>
      <div className="set-row">
        <Segmented
          label={zh ? "方向" : "Orientation"}
          value={set.landscape ? "landscape" : "portrait"}
          onChange={(v) => app.sets.update({ landscape: v === "landscape" })}
          options={[
            { value: "portrait", label: zh ? "竖屏" : "Portrait" },
            { value: "landscape", label: zh ? "横屏" : "Landscape" },
          ]}
        />
        <Segmented
          label={zh ? "设备位置" : "Device placement"}
          value={set.device}
          onChange={(device) => app.sets.update({ device })}
          options={[
            { value: "fit", label: zh ? "适应" : "Fit" },
            { value: "bleed", label: zh ? "出血" : "Bleed" },
          ]}
        />
      </div>
      <div className="toggle-row">
        <span className="label">
          {zh ? "跨页背景" : "Flow background across slides"}
          <small>
            {zh ? "用一张宽幅背景贯穿整组截图" : "One wide background, split between slides"}
          </small>
        </span>
        <Switch
          checked={set.flow}
          label={zh ? "跨页背景" : "Flow background across slides"}
          onChange={(flow) => app.sets.update({ flow })}
        />
      </div>
      <p className="note" style={{ marginTop: 4 }}>
        {set.slides.length} {zh ? "张" : "slides"} · {size.width} × {size.height} ·{" "}
        {zh ? "商店导出不含透明通道" : "no transparency (App Store rule)"}
      </p>
    </>
  );
  if (bare) return <div className="tray">{body}</div>;
  return (
    <section className="tray" aria-labelledby="t-set" data-testid="set-tray">
      <div className="tray-head">
        <h2 id="t-set">{zh ? "商店截图套组" : "App Store set"}</h2>
        <span className="meta">
          {SET_MIN_SLIDES}–{SET_MAX_SLIDES} {zh ? "张" : "slides"}
        </span>
      </div>
      {body}
    </section>
  );
});

export const SetStylesTray = memo(function SetStylesTray({ bare = false }: { bare?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const { set, selected } = useSet();
  const template = useScene((s) => s.scene);
  const scenes = useMemo(
    () =>
      SET_STYLES.map((st) => {
        const tpl = applyStylePatch(template, setStylePatch(st, set.sizePresetId));
        const s = { ...set, text: { ...set.text, ...st.text } };
        return { id: st.id, name: st.name, scene: slideScene(s, tpl, selected, app.resolver) };
      }),
    [set, template, selected, app],
  );
  const grid = (
    <div className={bare ? "rail" : "presets set-styles"}>
      {scenes.map(({ id, name, scene }) => (
        <button
          key={id}
          type="button"
          className={`preset${set.styleId === id ? " on" : ""}`}
          aria-pressed={set.styleId === id}
          aria-label={zh ? `${names[id] ?? name}套组样式` : `${name} set style`}
          onClick={() => app.sets.applyStyle(id)}
        >
          <div className="thumb tall">
            <SceneThumb scene={scene} target={bare ? 120 : 110} priority={6} />
          </div>
          <span className="name">{zh ? (names[id] ?? name) : name}</span>
        </button>
      ))}
    </div>
  );
  if (bare) return grid;
  return (
    <section className="tray" aria-labelledby="t-set-styles" data-testid="set-styles-tray">
      <div className="tray-head">
        <h2 id="t-set-styles">{zh ? "发布样式" : "Styles"}</h2>
      </div>
      {grid}
    </section>
  );
});

export const SlideTray = memo(function SlideTray({ bare = false }: { bare?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const { set, selected } = useSet();
  const slide = set.slides[selected];
  useUi((u) => u.assetsVersion);
  if (!slide) return null;
  const n = set.slides.length;
  const mismatch = app.sets.slideMismatch(selected);
  const lines = headlineLineCount(set, slide);
  const body = (
    <>
      <div className="slide-shot">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          data-testid="slide-image"
          onClick={() => openFilePicker((f) => void app.sets.setSlideImage(selected, f))}
        >
          <Icon name="image" size="sm" />{" "}
          {slide.assetId
            ? zh
              ? "替换截图"
              : "Replace screenshot"
            : zh
              ? "添加截图"
              : "Add screenshot"}
        </button>
        {slide.assetId && (
          <button
            type="button"
            className="link quiet"
            onClick={() => app.sets.updateSlide(selected, { assetId: null })}
          >
            {zh ? "移除" : "Remove"}
          </button>
        )}
      </div>
      {mismatch && (
        <div className="warn-note slide-guard" data-testid="slide-guard" role="status">
          <Icon name="alert" size="sm" />
          <span>
            {zh
              ? "截图与画布方向不一致，显示区域较小。"
              : `This screenshot is ${set.landscape ? "portrait" : "landscape"}. Rotate or crop to fit.`}
            <span className="guard-acts">
              <button type="button" className="link" onClick={() => app.sets.rotateSet()}>
                {zh ? "旋转设备" : "Rotate device"}
              </button>
              <button
                type="button"
                className="link"
                onClick={() => app.sets.cropToDevice(selected)}
              >
                {zh
                  ? "按设备比例裁剪"
                  : `Crop to ${set.sizePresetId.includes("ipad") ? "tablet" : "phone"}`}
              </button>
            </span>
          </span>
        </div>
      )}
      {slide.crop && (
        <p className="note">
          {zh ? "已按设备比例裁剪。" : "Showing a device-shaped part of the screenshot. "}
          <button
            type="button"
            className="link quiet"
            onClick={() => app.sets.updateSlide(selected, { crop: undefined })}
          >
            {zh ? "显示完整截图" : "Show all"}
          </button>
        </p>
      )}
      <label className="field-stack">
        <span className="field-label">{zh ? "主标题" : "Headline"}</span>
        <span className="input">
          <input
            value={slide.headline}
            placeholder={zh ? "用一句话概括亮点" : "Say the big idea"}
            data-testid="slide-headline"
            onChange={(e) => app.sets.updateSlide(selected, { headline: e.target.value })}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </span>
      </label>
      {lines > 3 && (
        <p className="note warn-text" data-testid="headline-long">
          {zh
            ? `当前标题占 ${lines} 行${lines > 4 ? "，部分内容将被截断" : ""}。建议控制在三行内。`
            : `This headline needs ${lines} lines${lines > 4 ? " and gets cut off" : ""}. Keep it to 3 so every slide lines up.`}
        </p>
      )}
      <label className="field-stack">
        <span className="field-label">{zh ? "副标题" : "Subhead"}</span>
        <span className="input area">
          <textarea
            value={slide.subhead}
            rows={2}
            placeholder={zh ? "补充说明" : "A few supporting words"}
            data-testid="slide-subhead"
            onChange={(e) => app.sets.updateSlide(selected, { subhead: e.target.value })}
            onKeyDown={(e) => e.stopPropagation()}
          />
        </span>
      </label>
      <div className="slide-actions">
        <button
          type="button"
          className="icon-btn"
          aria-label={zh ? "左移截图" : "Move slide left"}
          title={zh ? "左移 (⌥←)" : "Move left (⌥←)"}
          disabled={selected === 0}
          onClick={() => app.sets.moveSlide(selected, -1)}
        >
          <Icon name="arrowLeft" />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={zh ? "右移截图" : "Move slide right"}
          title={zh ? "右移 (⌥→)" : "Move right (⌥→)"}
          disabled={selected === n - 1}
          onClick={() => app.sets.moveSlide(selected, 1)}
        >
          <Icon name="arrowRight" />
        </button>
        <span className="sep" aria-hidden="true" />
        <button
          type="button"
          className="icon-btn"
          aria-label={zh ? "复制截图" : "Duplicate slide"}
          title={zh ? "复制" : "Duplicate"}
          disabled={n >= SET_MAX_SLIDES}
          onClick={() => app.sets.duplicateSlide(selected)}
        >
          <Icon name="duplicate" />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={zh ? "删除截图" : "Delete slide"}
          title={
            n <= SET_MIN_SLIDES
              ? zh
                ? `至少保留 ${SET_MIN_SLIDES} 张`
                : `A set needs at least ${SET_MIN_SLIDES} slides`
              : zh
                ? "删除"
                : "Delete"
          }
          disabled={n <= SET_MIN_SLIDES}
          onClick={() => app.sets.removeSlide(selected)}
        >
          <Icon name="trash" />
        </button>
      </div>
    </>
  );
  if (bare) return <div className="tray">{body}</div>;
  return (
    <section className="tray" aria-labelledby="t-slide" data-testid="slide-tray">
      <div className="tray-head">
        <h2 id="t-slide">
          {zh ? "截图" : "Slide"} {selected + 1}{" "}
          <span className="muted">
            {zh ? "/" : "of"} {n}
          </span>
        </h2>
      </div>
      {body}
    </section>
  );
});

export const HeadlineTray = memo(function HeadlineTray({ bare = false }: { bare?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const { set } = useSet();
  const t = set.text;
  const body = (
    <>
      <div className="set-row">
        <Segmented
          label={zh ? "文字位置" : "Text position"}
          value={t.position}
          onChange={(position) => app.sets.updateText({ position })}
          options={[
            { value: "top", label: zh ? "上方" : "Top" },
            { value: "bottom", label: zh ? "下方" : "Bottom" },
          ]}
        />
        <Segmented
          label={zh ? "文字对齐" : "Text alignment"}
          value={t.align}
          onChange={(align) => app.sets.updateText({ align })}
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
      </div>
      <div className="set-row" style={{ marginTop: 8 }}>
        <Segmented
          label={zh ? "标题字体" : "Headline font"}
          value={t.font}
          onChange={(font) => app.sets.updateText({ font })}
          options={[
            { value: "display", label: zh ? "展示" : "Display" },
            { value: "sans", label: zh ? "无衬线" : "Sans" },
          ]}
        />
        <div className="colour-pair">
          <ColourButton
            value={t.color}
            label={zh ? "主标题颜色" : "Headline colour"}
            onChange={(color) => app.sets.updateText({ color })}
          />
          <ColourButton
            value={t.subColor}
            label={zh ? "副标题颜色" : "Subhead colour"}
            onChange={(subColor) => app.sets.updateText({ subColor })}
          />
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        <Slider
          label={zh ? "字号" : "Text size"}
          value={Math.round(t.size * 100)}
          min={70}
          max={140}
          stops={[{ value: 100, label: "1×" }]}
          format={(v) => `${Math.round(v)}%`}
          onChange={(v) => app.sets.updateText({ size: v / 100 })}
        />
      </div>
    </>
  );
  if (bare) return <div className="tray">{body}</div>;
  return (
    <section className="tray" aria-labelledby="t-headline" data-testid="headline-tray">
      <div className="tray-head">
        <h2 id="t-headline">{zh ? "标题排版" : "Headlines"}</h2>
        <span className="meta">{zh ? "全部截图" : "all slides"}</span>
      </div>
      {body}
    </section>
  );
});
