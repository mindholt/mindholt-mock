#!/usr/bin/env node
/**
 * MindHolt Mock artwork. Run manually from the MindHolt brand workspace with
 * `node mindholt-mock/scripts/render-mock-brand.mjs`. Keep the generated art
 * in brand/ so ordinary builds need neither the screenshot nor system fonts.
 * Sources: the MindHolt Mock favicon and our own ToolKit editor screenshot.
 * The upstream MIT notice in LICENSE continues to apply to Shotcandy code.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const path = (name) => new URL(`../${name}`, import.meta.url);
const save = (name, data) => writeFileSync(path(name), data);
const mark = readFileSync(path("brand/icons/favicon.svg"), "utf8");
const screenshot = await loadImage(readFileSync(path("../designs/toolkit-b/polish-light.png")));

function sized(svg, size) {
  return svg.replace("<svg ", `<svg width="${size}" height="${size}" `);
}

const fullBleed = mark.replace('rx="14"', 'rx="0"').replace(/  <rect x="1.5".*\n/, "");
const maskable = fullBleed
  .replace('  <rect x="12"', '  <g transform="translate(4 4) scale(.875)">\n  <rect x="12"')
  .replace("</svg>", "  </g>\n</svg>");
const dark = mark.replace('#0D0F14"/>', '#06070A"/>');
save("public/favicon.svg", mark);
save("brand/logo-mark.svg", mark);
for (const [name, svg] of Object.entries({
  "app-icon": mark,
  "app-icon-dark": dark,
  "app-icon-maskable": maskable,
  "apple-touch-icon": fullBleed,
})) {
  save(`brand/icons/${name}.svg`, sized(svg, 512));
}

async function renderIcon(name, svg, size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(await loadImage(Buffer.from(sized(svg, 512))), 0, 0, size, size);
  const png = canvas.toBuffer("image/png");
  save(`brand/icons/${name}.png`, png);
  return png;
}

const sizes = [16, 32, 48];
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
const ico = [directory];
let offset = directory.length;
for (const [i, size] of sizes.entries()) {
  const png = await renderIcon(`favicon-${size}`, mark, size);
  const entry = directory.subarray(6 + i * 16);
  entry[0] = entry[1] = size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  ico.push(png);
  offset += png.length;
}
save("brand/icons/favicon.ico", Buffer.concat(ico));
await renderIcon("apple-touch-icon", fullBleed, 180);
await renderIcon("icon-192", mark, 192);
await renderIcon("icon-512", mark, 512);
await renderIcon("icon-dark-512", dark, 512);
await renderIcon("icon-maskable-512", maskable, 512);

const titles = {
  default: ["Screenshot", "studio"],
  about: ["About", "the studio"],
  "add-border-to-image": ["Image", "borders"],
  alternatives: ["Compare", "editors"],
  "alternatives-screely": ["Browser", "mockups"],
  "alternatives-shots-so": ["Device", "mockups"],
  "app-store-screenshots": ["App Store", "screens"],
  "batch-screenshot-editor": ["Batch", "editing"],
  "code-screenshot": ["Code", "snapshots"],
  "macos-window-frame": ["Window", "frames"],
  "og-image-maker": ["Social", "previews"],
  "redact-screenshot": ["Screenshot", "redaction"],
  "round-corners": ["Rounded", "corners"],
  "screenshot-beautifier": ["Screenshot", "styling"],
  "screenshot-mockup": ["Multi-screen", "mockups"],
  tools: ["Studio", "tools"],
};
const icon = await loadImage(Buffer.from(sized(mark, 144)));
for (const [slug, [first, last]] of Object.entries(titles)) {
  const canvas = createCanvas(1200, 630);
  const ctx = canvas.getContext("2d");
  const ink = "#111318";
  const signal = "#E84C22";
  ctx.fillStyle = "#F4F4F1";
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#D3D3CE";
  for (let y = 15; y < 630; y += 20) {
    for (let x = 505; x < 1200; x += 20) ctx.fillRect(x, y, 2, 2);
  }
  ctx.drawImage(icon, 54, 48, 58, 58);
  ctx.fillStyle = ink;
  ctx.font = "bold 32px Arial, sans-serif";
  ctx.fillText("MindHolt Mock", 128, 89);
  ctx.font = "bold 76px Arial, sans-serif";
  ctx.fillText(first, 54, 304, 452);
  ctx.fillStyle = signal;
  ctx.fillText(last, 54, 385, 450);
  ctx.font = "22px Menlo, monospace";
  ctx.fillStyle = ink;
  ctx.fillText("mock.mindholt.com", 58, 566);

  ctx.translate(845, 316);
  ctx.rotate(-0.105);
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    ctx.fillStyle = signal;
    ctx.fillRect(dx * 316, dy * 216, -dx * 27, -dy * 4);
    ctx.fillRect(dx * 316, dy * 216, -dx * 4, -dy * 27);
  }
  ctx.shadowColor = "#11131859";
  ctx.shadowBlur = 35;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.roundRect(-302, -202, 604, 404, 18);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.roundRect(-292, -192, 584, 384, 9);
  ctx.clip();
  ctx.drawImage(screenshot, -292, -192, 584, 384);
  save(
    slug === "default" ? "brand/og-image.png" : `brand/og/${slug}.png`,
    canvas.toBuffer("image/png"),
  );
}
