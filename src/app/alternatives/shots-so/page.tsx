import Link from "next/link";
import { ToolLanding, pageMetadata, type ToolPageData } from "@/components/site/ToolLanding";
import { COMPARE_CHECKED, TOOLS } from "@/config/compare";
import { STYLE_PRESETS } from "@/engine/presets/styles";

const DESC =
  "Compare MindHolt Mock and Shots.so for backgrounds, frames, batch export and multi-screen mockups.";

export const metadata = pageMetadata({
  path: "/alternatives/shots-so/",
  title: "Free Shots.so alternative · MindHolt Mock",
  social: "A free alternative to Shots.so",
  description: DESC,
  image: "/og/alternatives-shots-so.png",
});

const d: ToolPageData = {
  slug: "alternatives/shots-so",
  crumb: "Shots.so alternative",
  parent: { label: "Alternatives", href: "/alternatives/" },
  appName: "MindHolt Mock, a Shots.so alternative",
  description: DESC,
  ogImage: "/og/alternatives-shots-so.png",
  h1: (
    <>
      A free <em>alternative to Shots.so</em>
    </>
  ),
  lede: "MindHolt Mock includes backgrounds, frames, shadows, social sizes, batch export and multi-screen layouts. Edit screenshots in your browser without an account.",
  style: "grape-soda",
  frameLabel: "style",
  hero: {
    src: "/showcase/alt-shots-hero.webp",
    alt: "A dashboard and a phone screenshot side by side on a purple background",
    pills: ["Side by side", "Grape Isometric", "Free"],
    width: 1100,
    height: 756,
  },
  stepsTitle: "Switching takes about a minute",
  steps: [
    [
      "Paste your screenshot",
      "Paste or drop it above, or open the editor. There's nothing to install and no account to make.",
    ],
    [
      "Pick a style",
      `Browse ${STYLE_PRESETS.length} styles rendered with your own screenshot (press G), or press S to shuffle.`,
    ],
    [
      "Export",
      "Copy it, or download PNG, JPEG or WebP up to 4×, or MP4, WebM or GIF with a motion.",
    ],
  ],
  examples: [
    {
      src: "/showcase/layout-hero.webp",
      name: "Hero",
      note: "three screens",
      width: 720,
      height: 540,
      alt: "A landing page in front of two smaller screens on a tangerine gradient",
    },
    {
      src: "/showcase/beautifier-3.webp",
      name: "Sorbet Phone",
      note: "phone frame",
      width: 720,
      height: 540,
      alt: "A habit tracker screenshot inside a drawn phone frame on a pink gradient",
    },
    {
      src: "/showcase/macos-3.webp",
      name: "Strawberry Satin",
      note: "window on a wallpaper",
      width: 720,
      height: 540,
      alt: "A project board in a macOS-style window on a red satin wallpaper",
    },
  ],
  sections: [
    {
      title: "MindHolt Mock and Shots.so in one paragraph",
      body: (
        <>
          <p>
            Both tools turn a screenshot into a finished image with a background, a frame and a
            shadow in the browser. Shots.so focuses on device mockups, camera angles and animated video.
            MindHolt Mock lets you style a batch or combine several screenshots into one design.
          </p>
        </>
      ),
    },
    {
      title: "When Shots.so is the better pick",
      body: (
        <ul>
          <li>
            You want lots of device mockups and camera angles. Shots.so&apos;s catalogue and layout
            presets go further than MindHolt Mock&apos;s six drawn frames.
          </li>
          <li>
            You make a lot of animated product videos and want its zoom effects and animation
            presets.
          </li>
          <li>You already have a paid plan and a workflow built around it.</li>
        </ul>
      ),
    },
    {
      title: "When MindHolt Mock is the better pick",
      body: (
        <ul>
          <li>
            <b>You want a quick export.</b> Save a screenshot at up to 4× resolution without signing in.
          </li>
          <li>
            <b>You have many screenshots.</b> Style up to 100 at once and export a ZIP with the
            original file names. See the{" "}
            <Link href="/batch-screenshot-editor/">batch screenshot editor</Link>.
          </li>
          <li>
            <b>You want several screens in one image</b> in a tidy layout: side by side, overlap,
            hero, cascade, fan or grid. See{" "}
            <Link href="/screenshot-mockup/">multi-screen mockups</Link>.
          </li>
          <li>
            <b>You prefer local rendering.</b> Your browser draws the screenshot and generates the export.
          </li>
          <li>
            <b>You also need code images or App Store sets.</b> Both are modes in the same editor.
          </li>
        </ul>
      ),
    },
    {
      title: "Rebuilding a Shots.so look in MindHolt Mock",
      body: (
        <>
          <p>Most Shots.so designs map onto a few MindHolt Mock controls:</p>
          <ul>
            <li>
              <b>Device mockups</b>: pick the phone, tablet or laptop frame (press <kbd>F</kbd> to
              cycle), then add 3D tilt under Layout for an angled look.
            </li>
            <li>
              <b>Backgrounds</b>: gradients, meshes, 12 wallpapers, your own image, or{" "}
              <b>From your shot</b>, which builds a palette from the screenshot itself.
            </li>
            <li>
              <b>Several items on one canvas</b>: use a multi-screen layout instead of placing each
              item by hand; the spacing, tilt and overlap are sliders.
            </li>
            <li>
              <b>Animation</b>: the Motion tray has eight presets, exported as MP4, WebM or GIF at
              up to 4K.
            </li>
          </ul>
        </>
      ),
    },
  ],
  compare: {
    title: "MindHolt Mock vs Shots.so",
    tools: [TOOLS.shotcandy, TOOLS.shots],
    rows: [
      { feature: "Price", values: ["Free", "Free tier; Plus $10/mo, Pro $15/mo"] },
      { feature: "Account", values: ["None", "Needed to export video"] },
      { feature: "Style many screenshots at once", values: ["Yes, up to 100", "Not listed"] },
      { feature: "Several screenshots in one image", values: ["Yes, 6 layouts", "Not listed"] },
      { feature: "Video export", values: ["MP4, WebM, GIF", "MP4, GIF"] },
      { feature: "Style screen recordings", values: ["Yes, MP4, MOV, WebM", "Not listed"] },
      { feature: "Code images", values: ["Yes", "Not listed"] },
      { feature: "App Store sets", values: ["Yes", "Not listed"] },
    ],
    checked: COMPARE_CHECKED,
    note: "Shots.so has no public pricing page; the prices above are the ones its app shows.",
  },
  faqTitle: "Shots.so alternative FAQ",
  faq: [
    [
      "Is MindHolt Mock really free?",
      "Yes. No account is required. The optional corner credit is off by default.",
    ],
    [
      "Can I import my Shots.so designs?",
      "No. Start from the original screenshot: paste it and pick a style. Most looks take a few clicks to rebuild.",
    ],
    [
      "Does MindHolt Mock have 3D device mockups?",
      "It has drawn phone, tablet and laptop frames plus 3D tilt, but not photographic 3D scenes. For those, Shots.so or a mockup library is a better fit.",
    ],
    [
      "Does it work on Windows and Linux?",
      "Yes. It runs in any modern browser, on any system, including phones.",
    ],
    [
      "Can I use the images commercially?",
      "Check the rights to your screenshots, logos and third-party assets before using your exports commercially. The Licenses page lists notices for included components.",
    ],
  ],
  related: [
    { label: "All alternatives", href: "/alternatives/" },
    { label: "Screely alternative", href: "/alternatives/screely/" },
    { label: "Screenshot beautifier", href: "/screenshot-beautifier/" },
    { label: "Multi-screen mockup", href: "/screenshot-mockup/" },
  ],
  cta: "Paste a screenshot and see it styled in a second.",
};

export default function Page() {
  return <ToolLanding d={d} />;
}
