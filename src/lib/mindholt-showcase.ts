/**
 * Generates a retina-sharp MindHolt Studio showcase screenshot locally via Canvas
 * so first-time visitors on mock.mindholt.com land directly in a live, native workbench.
 */
function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function createMindHoltShowcaseBlob(): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const W = 1600;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Base architectural obsidian canvas
  ctx.fillStyle = "#0D0F13";
  ctx.fillRect(0, 0, W, H);

  // Subtle vermilion editorial ambient glow top-right
  const glow = ctx.createRadialGradient(1340, 140, 20, 1340, 140, 560);
  glow.addColorStop(0, "rgba(232, 76, 34, 0.16)");
  glow.addColorStop(1, "rgba(232, 76, 34, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Left hairline sidebar
  ctx.fillStyle = "#12151C";
  ctx.fillRect(0, 0, 268, H);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(268, 0);
  ctx.lineTo(268, H);
  ctx.stroke();

  // MindHolt mark in sidebar
  rr(ctx, 28, 30, 34, 34, 8);
  ctx.fillStyle = "#E84C22";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("M", 37, 53);

  ctx.fillStyle = "#F1F5F9";
  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText("MindHolt Studio", 74, 53);

  const nav = [
    { label: "01  Overview", active: true },
    { label: "02  CardKit Engine", active: false },
    { label: "03  Mockup Studio", active: false },
    { label: "04  PDF Workbench", active: false },
    { label: "05  Chart Editorial", active: false },
    { label: "06  Edge Telemetry", active: false },
  ];
  nav.forEach((item, i) => {
    const y = 116 + i * 48;
    if (item.active) {
      rr(ctx, 18, y - 24, 232, 38, 8);
      ctx.fillStyle = "rgba(232, 76, 34, 0.15)";
      ctx.fill();
      ctx.strokeStyle = "rgba(232, 76, 34, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = item.active ? "#F8FAFC" : "#8F99AB";
    ctx.font = `${item.active ? 600 : 500} 14px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillText(item.label, 34, y);
  });

  // Bottom sidebar local-first badge
  rr(ctx, 20, H - 126, 228, 98, 12);
  ctx.fillStyle = "#171B24";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.stroke();
  ctx.fillStyle = "#8F99AB";
  ctx.font = '600 11px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText("PRIVACY ENGINE", 36, H - 96);
  ctx.fillStyle = "#10B981";
  ctx.font = '600 15px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("● 100% Browser-Local", 36, H - 68);
  ctx.fillStyle = "#64748B";
  ctx.font = '500 12px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText("zero uploads · offline ok", 36, H - 44);

  // Header
  ctx.fillStyle = "#F8FAFC";
  ctx.font = '600 28px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("Release Metrics · mock.mindholt.com", 316, 60);
  ctx.fillStyle = "#7C8696";
  ctx.font = '400 15px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("Paste any screenshot (⌘V) or drop a file anywhere to replace this showcase.", 316, 88);

  rr(ctx, 1384, 36, 170, 38, 8);
  ctx.fillStyle = "#E84C22";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("Export 4K PNG", 1418, 60);

  // 4 Swiss KPI Cards
  const kpis = [
    { label: "RENDER LATENCY", value: "11.4 ms", delta: "60 FPS", color: "#10B981" },
    { label: "LOCAL EXPORTS", value: "100%", delta: "0 UPLOADS", color: "#FF6338" },
    { label: "MAX RESOLUTION", value: "4× PNG", delta: "LOSSLESS", color: "#F59E0B" },
    { label: "SUITE MODULES", value: "08 LIVE", delta: "MINDHOLT", color: "#38BDF8" },
  ];
  kpis.forEach((k, i) => {
    const x = 316 + i * 314;
    const y = 122;
    rr(ctx, x, y, 296, 126, 12);
    ctx.fillStyle = "#14171E";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.085)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#7C8696";
    ctx.font = '600 11.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(k.label, x + 22, y + 34);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = '700 30px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(k.value, x + 22, y + 80);

    ctx.fillStyle = k.color;
    ctx.font = '600 12px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(k.delta, x + 22, y + 108);
  });

  // Main Editorial Curve Card
  const cx = 316;
  const cy = 276;
  const cw = 820;
  const ch = 384;
  rr(ctx, cx, cy, cw, ch, 14);
  ctx.fillStyle = "#14171E";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.085)";
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("Canvas Render Throughput", cx + 26, cy + 40);
  ctx.fillStyle = "#7C8696";
  ctx.font = '400 13px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText("CLIENT-SIDE COMPOSITOR · 2X / 4X RETINA", cx + 26, cy + 64);

  for (let g = 0; g < 5; g++) {
    const gy = cy + 108 + g * 56;
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 26, gy);
    ctx.lineTo(cx + cw - 26, gy);
    ctx.stroke();
  }

  const pts = [0.74, 0.68, 0.62, 0.64, 0.52, 0.44, 0.48, 0.34, 0.28, 0.22, 0.16, 0.12];
  const step = (cw - 80) / (pts.length - 1);
  const sx = cx + 40;
  const ty = cy + 108;
  const sy = 224;

  ctx.beginPath();
  pts.forEach((p, idx) => {
    const px = sx + idx * step;
    const py = ty + p * sy;
    if (idx === 0) ctx.moveTo(px, py);
    else {
      const px0 = sx + (idx - 1) * step;
      const py0 = ty + pts[idx - 1]! * sy;
      const mx = (px0 + px) / 2;
      ctx.bezierCurveTo(mx, py0, mx, py, px, py);
    }
  });
  ctx.lineTo(sx + (pts.length - 1) * step, ty + sy);
  ctx.lineTo(sx, ty + sy);
  ctx.closePath();
  const area = ctx.createLinearGradient(0, ty, 0, ty + sy);
  area.addColorStop(0, "rgba(232, 76, 34, 0.34)");
  area.addColorStop(1, "rgba(232, 76, 34, 0)");
  ctx.fillStyle = area;
  ctx.fill();

  ctx.beginPath();
  pts.forEach((p, idx) => {
    const px = sx + idx * step;
    const py = ty + p * sy;
    if (idx === 0) ctx.moveTo(px, py);
    else {
      const px0 = sx + (idx - 1) * step;
      const py0 = ty + pts[idx - 1]! * sy;
      const mx = (px0 + px) / 2;
      ctx.bezierCurveTo(mx, py0, mx, py, px, py);
    }
  });
  ctx.strokeStyle = "#FF6338";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Right Side Presets Matrix Card
  const rx = 1160;
  const rw = 394;
  rr(ctx, rx, cy, rw, ch, 14);
  ctx.fillStyle = "#14171E";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.085)";
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '600 18px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("Active Studio Capabilities", rx + 24, cy + 40);

  const caps = [
    { name: "Device & Window Frames", pct: 0.96, color: "#FF6338" },
    { name: "3D Tilt & Multi-Shadow", pct: 0.88, color: "#F59E0B" },
    { name: "Blur & Pixelate Redact", pct: 0.92, color: "#10B981" },
    { name: "Batch & Multi-Screen", pct: 0.84, color: "#38BDF8" },
    { name: "MP4 / WebM / GIF Motion", pct: 0.8, color: "#94A3B8" },
  ];
  caps.forEach((c, idx) => {
    const ry = cy + 96 + idx * 54;
    ctx.fillStyle = "#CBD5E1";
    ctx.font = '500 13.5px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(c.name, rx + 24, ry);
    rr(ctx, rx + 24, ry + 12, rw - 48, 8, 4);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fill();
    rr(ctx, rx + 24, ry + 12, (rw - 48) * c.pct, 8, 4);
    ctx.fillStyle = c.color;
    ctx.fill();
  });

  // Bottom Ecosystem Index Table
  const ty2 = 684;
  rr(ctx, 316, ty2, 1238, 280, 14);
  ctx.fillStyle = "#14171E";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.085)";
  ctx.stroke();

  ctx.fillStyle = "#F8FAFC";
  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText("MindHolt Local-First Tool Suite", 342, ty2 + 40);

  const rows = [
    ["01", "mock.mindholt.com", "Screenshot Beautifier & 3D Mockup Studio", "ACTIVE"],
    ["02", "card.mindholt.com", "Architectural Knowledge Card Studio", "READY"],
    ["03", "pdf.mindholt.com", "Zero-Upload Browser-Local PDF Workbench", "READY"],
    ["04", "chart.mindholt.com", "Editorial Publication Chart Studio", "READY"],
  ];
  rows.forEach(([num, domain, desc, tag], i) => {
    const ry = ty2 + 92 + i * 46;
    ctx.strokeStyle = "rgba(255,255,255,0.055)";
    ctx.beginPath();
    ctx.moveTo(342, ry - 26);
    ctx.lineTo(1528, ry - 26);
    ctx.stroke();

    ctx.fillStyle = "#FF6338";
    ctx.font = '600 13.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(num!, 342, ry);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = '600 14px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(domain!, 402, ry);

    ctx.fillStyle = "#94A3B8";
    ctx.font = '400 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(desc!, 670, ry);

    rr(ctx, 1420, ry - 17, 86, 24, 6);
    ctx.fillStyle = i === 0 ? "rgba(232, 76, 34, 0.2)" : "rgba(16, 185, 129, 0.14)";
    ctx.fill();
    ctx.fillStyle = i === 0 ? "#FF7E59" : "#34D399";
    ctx.font = '600 11.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(tag!, 1438, ry - 1);
  });

  return await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((blob) => resolve(blob), "image/png"),
  );
}
