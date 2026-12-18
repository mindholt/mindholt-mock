import { rectToQuad } from "@/engine/math/matrix";
import { defaultEnvironment, get2d } from "@/engine/render/env";
import { warpPerspective } from "@/engine/render/perspective";

export type Settings = {
  lock: boolean;
  time: string;
  date: string;
  color: string;
  status: boolean;
  fit: "auto" | "cover" | "contain";
  composition: "auto" | "portrait" | "wide";
};

export function framing(
  width: number,
  height: number,
  settings: Pick<Settings, "fit" | "composition">,
) {
  const vertical =
    settings.composition === "auto" ? height > width : settings.composition === "portrait";
  // Fill typical phone captures; avoid silently losing most of a wide or long screenshot.
  const aspect = width / height;
  const cover =
    settings.fit === "auto" ? aspect >= 0.38 && aspect <= 0.6 : settings.fit === "cover";
  return { vertical, cover };
}

export function composite(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  source: HTMLImageElement,
  settings: Settings,
) {
  const env = defaultEnvironment();
  const w = 500,
    h = 1050;
  const { vertical, cover } = framing(source.naturalWidth, source.naturalHeight, settings);
  const screen = env.createCanvas(w, h);
  const ctx = get2d(screen, { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#161819";
  ctx.fillRect(0, 0, w, h);
  const scale = (cover ? Math.max : Math.min)(w / source.naturalWidth, h / source.naturalHeight);
  const width = source.naturalWidth * scale,
    height = source.naturalHeight * scale;
  ctx.drawImage(source, (w - width) / 2, (h - height) / 2, width, height);
  if (settings.lock) {
    ctx.save();
    const shade = ctx.createLinearGradient(0, 0, 0, 390);
    shade.addColorStop(0, "#0006");
    shade.addColorStop(1, "#0000");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, 390);
    ctx.fillStyle = settings.color;
    ctx.shadowColor = "#0004";
    ctx.shadowBlur = 5;
    ctx.textAlign = "center";
    ctx.font = "500 23px system-ui";
    ctx.fillText(settings.date, w / 2, 136, w - 40);
    ctx.font = "600 130px system-ui";
    ctx.fillText(settings.time, w / 2, 254, w - 40);
    if (settings.status) {
      ctx.textAlign = "left";
      ctx.font = "600 16px system-ui";
      ctx.fillText("5G", 35, 36);
      for (let i = 0; i < 4; i++) ctx.fillRect(393 + i * 6, 36 - 4 * (i + 1), 4, 4 * (i + 1));
      ctx.strokeStyle = settings.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(428, 21, 32, 14);
      ctx.fillRect(431, 24, 23, 8);
      ctx.fillRect(463, 25, 3, 6);
    }
    ctx.restore();
  }
  // Daylight on the upper glass, falloff at the bezel and soft finger shadows.
  const glass = ctx.createLinearGradient(0, 0, w, h);
  glass.addColorStop(0, "#e1f6ff35");
  glass.addColorStop(0.46, "#daeafa05");
  glass.addColorStop(1, "#1713191a");
  ctx.fillStyle = glass;
  ctx.fillRect(0, 0, w, h);
  const rim = ctx.createLinearGradient(0, 0, w, 0);
  rim.addColorStop(0, "#10141b44");
  rim.addColorStop(0.035, "#10141b00");
  rim.addColorStop(0.965, "#10141b00");
  rim.addColorStop(1, "#10141b44");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, w, h);
  for (const [x, y, r] of [
    [490, 666, 120],
    [201, 975, 118],
  ] as const) {
    const shade = ctx.createRadialGradient(x, y, 30, x, y, r);
    shade.addColorStop(0, "#29180e55");
    shade.addColorStop(1, "#29180e00");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }
  // Screen corners in the original 3400px photo, before the 25px crop and 70% resize.
  const point = (x: number, y: number) => ({ x: (x - 25) * 0.7, y: y * 0.7 });
  const projection = rectToQuad({ x: 0, y: 0, width: w, height: h }, [
    point(1367, 252),
    point(1988, 284),
    point(1919, 1552),
    point(1311, 1528),
  ]);
  const layer = warpPerspective(
    env,
    screen,
    w,
    h,
    projection,
    photo.naturalWidth,
    photo.naturalHeight,
  );
  if (!layer) throw new Error("Screen projection failed");
  canvas.width = vertical ? 1002 : photo.naturalWidth;
  canvas.height = photo.naturalHeight;
  const out = canvas.getContext("2d")!;
  const offset = vertical ? -635 : 0;
  // The keyed glass has a subpixel fringe. Use a dark device backing under it.
  out.fillStyle = "#161819";
  out.fillRect(0, 0, canvas.width, canvas.height);
  out.drawImage(layer.canvas, layer.x + offset, layer.y);
  out.drawImage(photo, offset, 0);
}
