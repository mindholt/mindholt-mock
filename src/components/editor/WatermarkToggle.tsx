"use client";
import { Switch } from "../ui/controls";
import { useApp, useUi } from "./context";
import { useZh } from "./language";

/** The corner credit: one click off, remembered. */
export function WatermarkToggle() {
  const zh = useZh();
  const label = zh ? "显示 mock.mindholt.com 水印" : "mock.mindholt.com in the corner";
  const app = useApp();
  const on = useUi((s) => s.exportSettings.watermark);
  return (
    <div className="toggle-row" data-testid="watermark-row">
      <span className="label">
        {label}
        <small>
          {zh
            ? on
              ? "导出的作品角落会显示站点署名"
              : "已关闭，导出时不添加水印"
            : on
              ? "A small credit pill in the corner of exports"
              : "Off: your images carry no mark"}
        </small>
      </span>
      <Switch
        checked={on}
        label={label}
        onChange={(watermark) => app.setExportSettings({ watermark })}
      />
    </div>
  );
}
