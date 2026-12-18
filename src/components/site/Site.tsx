/** Shared chrome for content pages: nav (with Tools menu) and footer. */
import Link from "next/link";
import {
  COMPARE_PAGES,
  LICENSES_URL,
  MINDHOLT_HUB_URL,
  SITE_DEFINITION,
  SITE_NAME,
  TOOL_PAGES,
  UPSTREAM_URL,
} from "@/config/site";
import { Icon, LogoMark } from "../icons";
import { ThemeToggle, ToolsMenu } from "./SiteClient";

export function SiteNav({ active }: { active?: "about" | "tools" | "editor" }) {
  return (
    <header className="wrap nav">
      <Link className="brand" href="/" aria-label="MindHolt Mock editor">
        <LogoMark className="mark" />
        <span className="word">{SITE_NAME}</span>
      </Link>
      <nav className="links" aria-label="Main">
        <Link href="/" className={active === "editor" ? "on" : undefined}>
          Editor
        </Link>
        <ToolsMenu active={active === "tools"} />
        <Link
          href="/about/"
          className={active === "about" ? "on" : undefined}
          aria-current={active === "about" ? "page" : undefined}
        >
          About
        </Link>
        <a href={LICENSES_URL}>
          <Icon name="code" size="sm" /> Licenses
        </a>
      </nav>
      <div className="spacer" />
      <a
        className="promo-link"
        href={MINDHOLT_HUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="MindHolt Studio hub at mindholt.com"
      >
        <span className="promo-text">mindholt.com ↗</span>
      </a>
      <Link
        className="btn btn-primary btn-sm"
        href="/"
        style={{ height: 40, padding: "0 16px 3px" }}
      >
        <span className="label-long">Open the editor</span>
        <span className="label-short">Open editor</span>
      </Link>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap cols">
        <div style={{ flex: 1.4 }}>
          <Link
            className="brand"
            href="/"
            style={{ marginBottom: 12, display: "flex", width: "fit-content" }}
          >
            <LogoMark className="mark" />
            <span className="word">{SITE_NAME}</span>
          </Link>
          <p style={{ maxWidth: 300, lineHeight: "21px" }}>
            {SITE_DEFINITION}
          </p>
          <div className="theme-row">
            <ThemeToggle />
          </div>
        </div>
        <div>
          <h2>Tools</h2>
          {TOOL_PAGES.map((t) => (
            <Link key={t.href} href={t.href}>
              {t.label}
            </Link>
          ))}
          <Link href="/tools/">All tools</Link>
        </div>
        <div>
          <h2>Compare</h2>
          {COMPARE_PAGES.map((t) => (
            <Link key={t.href} href={t.href}>
              {t.label}
            </Link>
          ))}
        </div>
        <div>
          <h2>Project</h2>
          <a href={MINDHOLT_HUB_URL} target="_blank" rel="noopener noreferrer">
            MindHolt Hub (mindholt.com)
          </a>
          <Link href="/about/">About</Link>
          <a href={LICENSES_URL}>Licenses and notices</a>
          <a href={UPSTREAM_URL} target="_blank" rel="noopener noreferrer">
            Upstream: btahir/shotcandy (MIT)
          </a>
        </div>
        <div>
          <h2>Privacy</h2>
          <p style={{ maxWidth: 220, lineHeight: "21px" }}>
            Rendering happens in your browser. Saved projects may contain original screenshots.
          </p>
        </div>
      </div>
      <div className="wrap">
        <p className="sponsor">
          Part of{" "}
          <a href={MINDHOLT_HUB_URL} target="_blank" rel="noopener noreferrer">
            MindHolt Studio
          </a>{" "}
          · Based on{" "}
          <a href={UPSTREAM_URL} target="_blank" rel="noopener noreferrer">
            Shotcandy by Bilal Tahir (MIT)
          </a>
        </p>
      </div>
    </footer>
  );
}
