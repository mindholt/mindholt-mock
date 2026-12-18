import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { SiteFooter, SiteNav } from "@/components/site/Site";
import { Breadcrumbs, pageMetadata } from "@/components/site/ToolLanding";
import { LICENSES_URL, MINDHOLT_HUB_URL, SITE_DEFINITION, UPSTREAM_CREATOR, UPSTREAM_URL } from "@/config/site";
import { STYLE_PRESETS } from "@/engine/presets/styles";
import { CODE_LANGUAGE_COUNT, jsonLd, webPageGraph } from "@/lib/jsonld";

const DESC = SITE_DEFINITION;

export const metadata: Metadata = pageMetadata({
  path: "/about/",
  title: "About MindHolt Mock: screenshots and device mockups",
  social: "About MindHolt Mock: screenshot editing in your browser",
  description: DESC,
  image: "/og/about.png",
});

const CRUMBS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
];

const FEATURES: [string, string][] = [
  ["Paste, drop or pick", "PNG, JPEG and WebP screenshots"],
  ["Screen recordings", "MP4, MOV or WebM: trim, keep or drop the sound, export as video"],
  ["Many screenshots at once", "up to 100 in one style, with changes per image, saved as a ZIP"],
  [
    "Multi-screen designs",
    "2 to 6 screenshots in one image, in six layouts from side by side to grid",
  ],
  [`${STYLE_PRESETS.length} one-click styles`, "tilts, peeks, stacks and prints, on your own shot"],
  ["Gradients, mesh and wallpapers", "plus colours picked from your image"],
  ["Minimal styles", "plain white, soft grey, outline, graphite and a design-canvas look"],
  ["Frames", "macOS window, browser, phone, tablet, laptop, design canvas"],
  ["Annotations", "text, arrows and highlights"],
  ["Redaction", "blur, pixelate or a solid box over anything private"],
  ["Code images", `${CODE_LANGUAGE_COUNT} languages, 8 themes, highlighted lines`],
  ["App Store sets", "3 to 10 slides at Apple's exact sizes, exported as a ZIP"],
  ["Post and testimonial cards", "a name, handle, avatar and your words, no third-party API"],
  ["Motion", "zoom, float, 3D sweep and more, exported as MP4, WebM or GIF"],
  ["Output presets", "Open Graph, X, LinkedIn, Instagram, Product Hunt, App Store"],
  ["Export 1× to 4×", "PNG, JPEG, WebP, MP4, WebM or GIF, or copy to clipboard"],
  ["Save your own styles", "and back up projects as a file"],
  ["Keyboard shortcuts", "select, annotate and export"],
  ["Light and dark", "follows your system"],
];

const FAQ: [string, string][] = [
  [
    "Where are my screenshots processed?",
    "The editor decodes your screenshot, draws it on a canvas and generates exports in your browser. Your browser may store designs, including original media, on this device. Loading the website and its assets requires network access. Check what you share, especially when sending editable project files.",
  ],
  [
    "Can I style a screen recording?",
    "Yes. Drop in an MP4, MOV or WebM recording (up to 10 minutes). Trim it, keep or drop the sound, add motion, and export MP4, WebM or GIF. Playback and export options depend on browser codec support.",
  ],
  [
    "Can I style lots of screenshots at once?",
    "Yes. In Screenshot mode, add up to 100 images on a computer or 30 on a phone. Use All / This image to apply a style to the batch or adjust one image. Export as a ZIP, save to a folder in supported browsers, or use the share sheet on a phone.",
  ],
  [
    "Can I put several screenshots in one image?",
    "Yes. Under Screens, pick a layout (Side by side, Overlap, Hero, Cascade, Fan or Grid) and add 2 to 6 screenshots. Every style works with it. In a batch, select 2 to 6 images and choose Combine into one design. Screen recordings stay single.",
  ],
  [
    "Can I use the images commercially?",
    "Check the rights for each screenshot, logo, font and asset in your design. Exporting an image does not give you permission to use someone else’s material. See Licenses and notices for the terms covering the included components.",
  ],
  [
    "Is there a watermark or a paid plan?",
    "The editor is free to use. The corner credit is off by default. You can enable it in the Export panel.",
  ],
  [
    "Who maintains this edition?",
    "MindHolt maintains this adaptation independently. The upstream Shotcandy project is credited below.",
  ],
];

export default function AboutPage() {
  return (
    <div className="page">
      <SiteNav active="about" />
      <main>
        <section className="wrap about-hero">
          <div>
            <Breadcrumbs trail={CRUMBS} />
            <span className="eyebrow">
              MindHolt Mock
            </span>
            <h1 className="h1" style={{ marginTop: 18 }}>
              Studio screenshots, <em>in your browser.</em>
            </h1>
            <p className="lede" style={{ marginTop: 16, maxWidth: 500 }}>
              {SITE_DEFINITION}
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 28, flexWrap: "wrap" }}>
              <Link className="btn btn-primary btn-xl" href="/">
                Open the editor
              </Link>
              <a className="btn btn-secondary btn-xl" href={LICENSES_URL}>
                <Icon name="code" /> Licenses and notices
              </a>
            </div>
          </div>
          <div className="ba" aria-label="Before and after">
            <div className="raw">
              <img
                src="/samples/sample-kanban-light.webp"
                alt="A plain screenshot of a kanban board"
                width={1440}
                height={900}
              />
            </div>
            <span className="raw-label">Before</span>
            <svg className="swirl" viewBox="0 0 120 90" fill="none" aria-hidden="true">
              <path
                d="M6 70C30 86 70 84 96 46"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1 9"
              />
              <path
                d="M84 40l14 4-3 14"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sweet-label">After · Tangerine Dream</span>
            <div className="sweet">
              <img
                src="/showcase/about-after.webp"
                alt="The same kanban screenshot in a macOS window on a tangerine gradient"
                width={840}
                height={630}
                fetchPriority="high"
              />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap grid-3">
            <div className="card-soft pillar">
              <div
                className="icon-badge"
                style={{ background: "var(--sc-success-soft)", color: "var(--sc-success)" }}
              >
                <Icon name="lock" />
              </div>
              <h2 className="h3">Browser rendering</h2>
              <p className="body-copy">
                Your browser renders images on an HTML canvas and stores saved styles on this device.
              </p>
            </div>
            <div className="card-soft pillar">
              <div
                className="icon-badge"
                style={{ background: "var(--sc-accent-soft)", color: "var(--sc-accent-text)" }}
              >
                <Icon name="heart" />
              </div>
              <h2 className="h3">No account required</h2>
              <p className="body-copy">
                Choose a frame and a background, then export a screenshot at up to 4× resolution.
              </p>
            </div>
            <div className="card-soft pillar">
              <div
                className="icon-badge"
                style={{
                  background: "color-mix(in srgb, var(--sc-grape-500) 18%, transparent)",
                  color: "var(--sc-grape-700)",
                }}
              >
                <Icon name="code" />
              </div>
              <h2 className="h3">Built on Shotcandy</h2>
              <p className="body-copy">
                MindHolt adapted the editor and canvas renderer from Shotcandy by {UPSTREAM_CREATOR.name}.
              </p>
            </div>
          </div>
        </section>

        <section className="section alt">
          <div className="wrap split-2">
            <div>
              <h2 className="h2">What’s inside</h2>
              <p className="body-copy" style={{ marginTop: 12 }}>
                Tools for preparing product screenshots and screen recordings.
              </p>
            </div>
            <ul className="feature-list">
              {FEATURES.map(([a, b]) => (
                <li key={a}>
                  <Icon name="check" />
                  <span>
                    <b>{a}</b> — {b}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="wrap split-2">
            <div>
              <h2 className="h2">Questions about MindHolt Mock</h2>
            </div>
            <div className="faq">
              {FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>
                    {q} <Icon name="chevronDown" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section alt">
          <div className="wrap split-2 tight">
            <h2 className="h2">Licenses &amp; attribution</h2>
            <div className="prose">
              <p>
                MindHolt Mock is part of{" "}
                <a href={MINDHOLT_HUB_URL} target="_blank" rel="noopener noreferrer">
                  MindHolt Studio
                </a>. MindHolt maintains its own changes and branding independently.
              </p>
              <p>
                It is built upon the open-source{" "}
                <a href={UPSTREAM_URL} target="_blank" rel="noopener noreferrer">
                  Shotcandy
                </a>{" "}
                project by {UPSTREAM_CREATOR.name}. The MIT license covers the upstream material.
                Third-party components retain their own terms. See{" "}
                <a href={LICENSES_URL}>licenses, copyright notices and source information</a>.
              </p>
              <h3>How it compares</h3>
              <p>
                Compare options on the <Link href="/alternatives/">alternatives page</Link>, or browse
                every feature on the <Link href="/tools/">tools page</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 56, paddingBottom: 64 }}>
          <h2 className="h3" style={{ marginBottom: 12 }}>
            Credits
          </h2>
          <table className="credits">
            <tbody>
              <tr>
                <th scope="row">Type</th>
                <td>
                  Bricolage Grotesque, Figtree and Geist Mono, all under the SIL Open Font License
                  1.1
                </td>
              </tr>
              <tr>
                <th scope="row">Upstream</th>
                <td>
                  Based on{" "}
                  <a href={UPSTREAM_URL} target="_blank" rel="noopener noreferrer">
                    btahir/shotcandy
                  </a>{" "}
                  (Copyright © 2026 Bilal Tahir, MIT License)
                </td>
              </tr>
              <tr>
                <th scope="row">Wallpapers</th>
                <td>From the Shotcandy asset collection (MIT)</td>
              </tr>
              <tr>
                <th scope="row">Frames</th>
                <td>Vector artwork from Shotcandy. Device names identify compatible designs only.</td>
              </tr>
              <tr>
                <th scope="row">Video</th>
                <td>Mediabunny (MPL-2.0) reads and converts screen recordings in your browser</td>
              </tr>
              <tr>
                <th scope="row">Sample screenshots</th>
                <td>Includes fictional app demos from Shotcandy</td>
              </tr>
            </tbody>
          </table>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            webPageGraph({
              path: "/about/",
              type: "AboutPage",
              name: "About MindHolt Mock",
              description: DESC,
              crumbs: CRUMBS,
            }),
          ),
        }}
      />
    </div>
  );
}
