import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { SiteAnalytics } from "@/components/site/SiteAnalytics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/config/site";
import { jsonLd, siteGraph } from "@/lib/jsonld";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MindHolt Mock — Screenshot Beautifier & 3D Device Mockup Studio",
    template: "%s · MindHolt Mock",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "MindHolt" }, { name: "Bilal Tahir (upstream Shotcandy)" }],
  keywords: [
    "MindHolt Mock",
    "screenshot beautifier",
    "screenshot editor",
    "macOS window frame",
    "browser mockup",
    "Open Graph image",
    "device mockup",
    "free",
    "截图美化",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "MindHolt Mock — Screenshot Beautifier & 3D Device Mockup Studio",
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "MindHolt Mock" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MindHolt Mock — Screenshot Beautifier & 3D Device Mockup Studio",
    description: SITE_DESCRIPTION,
    images: ["/og/default.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  alternates: { canonical: `${SITE_URL}/` },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F4F1" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0B0E" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  preload("/fonts/figtree-latin-wght-normal.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/fonts/bricolage-grotesque-latin-opsz-normal.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script defer src="https://stats.aiqi.us.ci/script.js" data-website-id="25203d64-ea54-4933-ad6e-2f751aea1239" />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteGraph()) }}
        />
      </body>
      <SiteAnalytics />
    </html>
  );
}
