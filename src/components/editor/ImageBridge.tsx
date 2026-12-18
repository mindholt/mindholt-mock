"use client";

import { useEffect, useState } from "react";
import { receiveImage, sendImage } from "@/lib/studio-transfer";
import { useApp, useUi } from "./context";
import { useZh } from "./language";

export function ImageBridge() {
  const app = useApp();
  const ready = useUi((s) => s.dbReady);
  const zh = useZh();
  useEffect(() => {
    if (!ready) return;
    return receiveImage(
      "#image-studio",
      async (file) => {
        if (app.ui.get().hasContent || app.ui.get().importing || app.ui.get().mode !== "screenshot")
          return false;
        return app.loadBlob(file, { source: "image-studio" });
      },
      () =>
        app.toast({
          kind: "error",
          title: zh ? "图片接收失败，请手动导入" : "Transfer failed. Import the image manually.",
        }),
    );
  }, [app, ready, zh]);
  return null;
}

export function SendToImage() {
  const app = useApp();
  const zh = useZh();
  const hasContent = useUi((s) => s.hasContent);
  const busy = useUi((s) => s.exportBusy || s.importing);
  const [sending, setSending] = useState(false);
  if (!hasContent) return null;

  async function send() {
    setSending(true);
    try {
      await sendImage("#mock", async () => {
        const scene = app.exportTarget();
        const plan = app.exportPlan(app.ui.get().exportSettings, {}, scene);
        const result = await app.runExport("png", plan.scale, undefined, scene);
        return new File([result.blob], "mindholt-mock.png", { type: "image/png" });
      });
      app.toast({ kind: "info", title: zh ? "已发送到 Image Studio" : "Sent to Image Studio" });
    } catch (error) {
      app.toast({
        kind: "error",
        title:
          error instanceof Error && error.message === "file"
            ? zh
              ? "图片超过 32 MB，请减小导出尺寸"
              : "Exceeds 32 MB. Reduce export size."
            : zh
              ? "未能发送，请允许弹窗或手动导出"
              : "Transfer failed. Allow pop-ups or export manually.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-secondary"
      data-testid="send-to-image"
      title={
        zh
          ? "将当前画面作为 PNG 发送到 Image Studio（新标签页）"
          : "Send this frame as PNG to Image Studio in a new tab"
      }
      disabled={busy || sending}
      onClick={() => void send()}
    >
      {sending
        ? zh
          ? "正在发送…"
          : "Sending…"
        : zh
          ? "发送到 Image Studio ↗"
          : "Send to Image Studio ↗"}
    </button>
  );
}
