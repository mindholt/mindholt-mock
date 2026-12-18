# MindHolt Mock (`mock.mindholt.com`)

**MindHolt Mock** is a browser-based screenshot and device mockup editor from [MindHolt](https://mindholt.com/).

- **Site:** [mock.mindholt.com](https://mock.mindholt.com/)
- **Processing:** Images and recordings are rendered in the browser. Saved projects can include original media. Review exports before sharing them.

## Highlights

- **1-Click Studio Styles & Backdrops**: Curated gradients, meshes, wallpapers, solid colors, and auto-extracted screenshot palettes.
- **Frames & 3D Perspective**: macOS light/dark window, browser, phone, tablet, laptop, and design canvas frames with shadows and tilt.
- **Batch & Multi-Screen Mockups**: Style up to 100 screenshots at once (ZIP / folder export) or combine 2–6 screens into hero, cascade, fan, overlap, and grid layouts.
- **Annotations & Redaction**: Text, arrows, highlights, and blur / pixelate / solid-box privacy redaction.
- **Code, App Store & Video Export**: Highlighted code cards, exact App Store Connect screenshot sets, crisp 1×–4× PNG/JPEG/WebP exports, and browser-local MP4/WebM/GIF animations.

## Development & Static Export

```bash
pnpm install
pnpm dev
pnpm build   # Generates pure static export in ./out for Cloudflare Pages
```

## License & Upstream Attribution

MindHolt Mock adapts [Shotcandy](https://github.com/btahir/shotcandy) by Bilal Tahir (Copyright © 2026 Bilal Tahir). The upstream code is distributed under the [MIT License](./LICENSE). MindHolt maintains this adaptation independently. The upstream license statement does not grant a separate license for MindHolt’s own changes or branding.

The editor uses Shotcandy’s canvas renderer and includes upstream styles, frames and demo assets. Fonts, media libraries and other third-party components retain their respective licenses. See the [license notices](https://mock.mindholt.com/licenses/index.html) or `/licenses/index.html` in the static export.
