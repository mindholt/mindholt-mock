/** Site-wide constants for MindHolt Mock (mock.mindholt.com). */

export const MINDHOLT_HUB_URL = "https://mindholt.com/";
export const LICENSES_URL = "/licenses/index.html";
export const UPSTREAM_URL = "https://github.com/btahir/shotcandy";
/** Canonical origin for metadata, sitemap and robots. */
export const SITE_URL = "https://mock.mindholt.com";
export const SITE_NAME = "MindHolt Mock";
export const APP_VERSION = "0.2.0";
/** Public product summary shared by the site and its metadata. */
export const SITE_DEFINITION =
  "MindHolt Mock is a free screenshot and device mockup editor. Style screenshots and screen recordings in your browser without signing up.";
export const SITE_DESCRIPTION =
  "Turn screenshots and screen recordings into images and videos in your browser. Add device frames, annotate details and export multiple designs at once.";
export const CREATOR = { name: "MindHolt", url: MINDHOLT_HUB_URL } as const;
export const UPSTREAM_CREATOR = { name: "Bilal Tahir", url: UPSTREAM_URL } as const;

export interface SitePage {
  href: string;
  /** Name in menus, footers and breadcrumbs. */
  label: string;
  /** One line for the tools hub, llms.txt and the homepage links. */
  blurb: string;
  /** Last real change to the page's content (sitemap lastmod), YYYY-MM-DD. */
  updated: string;
}

/** Tool landing pages: the Tools menu, footer, /tools/ hub, sitemap and llms.txt. */
export const TOOL_PAGES: readonly SitePage[] = [
  {
    href: "/screenshot-beautifier/",
    label: "Screenshot beautifier",
    blurb: "Backgrounds, shadows, frames and exact social sizes for any screenshot.",
    updated: "2026-12-15",
  },
  {
    href: "/batch-screenshot-editor/",
    label: "Batch screenshot editor",
    blurb: "Style up to 100 screenshots at once and export them as a ZIP.",
    updated: "2026-12-15",
  },
  {
    href: "/screenshot-mockup/",
    label: "Multi-screen mockup",
    blurb: "Put 2 to 6 screenshots in one image, in six layouts.",
    updated: "2026-12-15",
  },
  {
    href: "/app-store-screenshots/",
    label: "App Store screenshots",
    blurb: "A 3 to 10 slide set at Apple's exact sizes, with headlines.",
    updated: "2026-12-15",
  },
  {
    href: "/code-screenshot/",
    label: "Code to image",
    blurb: "Turn code into a highlighted image in a window, as PNG, MP4 or GIF.",
    updated: "2026-12-15",
  },
  {
    href: "/og-image-maker/",
    label: "Open Graph image maker",
    blurb: "1200 × 630 link previews, plus X, LinkedIn and Facebook sizes.",
    updated: "2026-12-15",
  },
  {
    href: "/macos-window-frame/",
    label: "macOS window frame",
    blurb: "A light or dark macOS-style window around any screenshot.",
    updated: "2026-12-15",
  },
  {
    href: "/redact-screenshot/",
    label: "Redact a screenshot",
    blurb: "Blur, pixelate or cover private details with a solid box before you share.",
    updated: "2026-12-15",
  },
  {
    href: "/round-corners/",
    label: "Round corners",
    blurb: "Round the corners of any image and download a transparent PNG.",
    updated: "2026-12-15",
  },
  {
    href: "/add-border-to-image/",
    label: "Add a border to an image",
    blurb: "A white, black or coloured border, with Instagram sizes that don't crop.",
    updated: "2026-12-15",
  },
];

/** Honest comparisons: the footer's Compare column, the sitemap and llms.txt. */
export const COMPARE_PAGES: readonly SitePage[] = [
  {
    href: "/alternatives/",
    label: "All alternatives",
    blurb: "MindHolt Mock next to Shots.so, Screely, Pika, Xnapper, CleanShot X and more.",
    updated: "2026-12-15",
  },
  {
    href: "/alternatives/shots-so/",
    label: "Shots.so alternative",
    blurb: "Compare framing, layouts and export options with Shots.so.",
    updated: "2026-12-15",
  },
  {
    href: "/alternatives/screely/",
    label: "Screely alternative",
    blurb: "A free alternative to Screely for window mockups.",
    updated: "2026-12-15",
  },
];

/** Every indexable page with its last change. */
export const INDEXED_PAGES: readonly Pick<SitePage, "href" | "updated">[] = [
  { href: "/", updated: "2026-12-15" },
  { href: "/tools/", updated: "2026-12-15" },
  ...TOOL_PAGES,
  ...COMPARE_PAGES,
  { href: "/about/", updated: "2026-12-15" },
];
