"use client";
/**
 * The mode switcher: Screenshot · Code · Post · App Store, as a candy
 * segmented pill in the header. Each mode keeps its own design.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../icons";
import { Popover, focusNextFrame, menuKeys } from "../ui/controls";
import { useApp, useUi } from "./context";
import { MODES } from "./modes";
import { useZh } from "./language";

const zhModes = {
  screenshot: ["截图", "为截图添加背景或设备边框"],
  code: ["代码", "粘贴代码并生成高亮图片"],
  post: ["卡片", "制作社交动态与引语卡片"],
  appstore: ["应用商店", "批量制作应用商店截图"],
} as const;

export function ModeSwitch({ compact = false }: { compact?: boolean }) {
  const zh = useZh();
  const app = useApp();
  const mode = useUi((s) => s.mode);
  const ref = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const b = root.querySelector<HTMLElement>("button.on");
      if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [mode, zh]);
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = MODES.findIndex((m) => m.id === mode);
    const next = MODES[(i + d + MODES.length) % MODES.length]!;
    const root = e.currentTarget;
    app.setMode(next.id);
    focusNextFrame(() => root.querySelector<HTMLButtonElement>(`[data-mode="${next.id}"]`));
  };
  return (
    <div
      ref={ref}
      className={`mode-switch${compact ? " compact" : ""}`}
      role="tablist"
      aria-label={zh ? "选择创作模式" : "What are you making?"}
      data-testid="mode-switch"
      onKeyDown={onKey}
    >
      {pill && (
        <span
          className="ms-pill"
          aria-hidden="true"
          style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
        />
      )}
      {MODES.map((m) => {
        const on = m.id === mode;
        return (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            data-mode={m.id}
            aria-label={zh ? zhModes[m.id][0] : m.label}
            className={`has-tip${on ? " on" : ""}`}
            onClick={() => app.setMode(m.id)}
          >
            <Icon name={m.icon} size="sm" />
            <span className="lbl">{zh ? zhModes[m.id][0] : compact ? m.short : m.label}</span>
            {!compact && (
              <span className="tip mode-tip" aria-hidden="true">
                <b>{zh ? zhModes[m.id][0] : m.label}</b> {zh ? zhModes[m.id][1] : m.blurb}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Narrow layout: the current mode as a small chip that opens a menu. */
export function MobileModeButton() {
  const zh = useZh();
  const app = useApp();
  const mode = useUi((s) => s.mode);
  const open = useUi((s) => s.popover === "mode");
  const ref = useRef<HTMLButtonElement>(null);
  const cur = MODES.find((m) => m.id === mode)!;
  const close = () => app.ui.set({ popover: null });
  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`chip mode-chip${open ? " on" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={
          zh ? `当前模式：${zhModes[cur.id][0]}，点击切换` : `Mode: ${cur.label}. Change mode`
        }
        data-testid="mode-chip"
        onClick={() => app.ui.set({ popover: open ? null : "mode" })}
      >
        <Icon name={cur.icon} size="sm" />
        <Icon name="chevronDown" size="xs" />
      </button>
      <Popover
        open={open}
        anchor={ref}
        onClose={close}
        label={zh ? "创作模式" : "Mode"}
        role="menu"
        className="menu"
        width={260}
      >
        <div onKeyDown={menuKeys}>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="menuitemradio"
              aria-checked={m.id === mode}
              className={`menu-item mode-item${m.id === mode ? " current" : ""}`}
              onClick={() => {
                close();
                app.setMode(m.id);
              }}
            >
              <Icon name={m.icon} size="sm" />
              <span>
                <b>{zh ? zhModes[m.id][0] : m.label}</b>
                <small>{zh ? zhModes[m.id][1] : m.blurb}</small>
              </span>
            </button>
          ))}
        </div>
      </Popover>
    </>
  );
}
