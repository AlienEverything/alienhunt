import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import { cookies } from "next/headers";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { Toaster } from "@/components/ui/sonner";
import { getDir, getLocale, t } from "@/i18n";
import { LANG_FX_SCRIPT } from "@/lib/lang-fx-script";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Arabic glyphs in either language (the switch shows "ع" on English pages). Only fetched when Arabic text appears.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  preload: false,
  display: "swap",
});

/**
 * Latin family, then Plex Sans Arabic, then the metric fallbacks. next/font's fallback face is local Arial with
 * no unicode-range, so if it came before Plex Sans Arabic it would draw the Arabic glyphs itself.
 */
function stack(latin: string, arabic: string) {
  const [l, ...lFallback] = latin.split(", ");
  const [a, ...aFallback] = arabic.split(", ");
  return [l, a, ...lFallback, ...aFallback].join(", ");
}
const FONT_VARS = {
  "--font-sans": stack(plexSans.style.fontFamily, plexArabic.style.fontFamily),
  "--font-mono": stack(plexMono.style.fontFamily, plexArabic.style.fontFamily),
} as React.CSSProperties;

export const generateMetadata = (): Metadata => ({
  title: { default: t("app.name"), template: `%s · ${t("app.name")}` },
  description: t("app.tagline"),
  applicationName: t("app.name"),
  appleWebApp: { capable: true, title: "AlienHunt", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // Next emits only `mobile-web-app-capable`; older iOS Safari still reads the apple- name.
  other: { "apple-mobile-web-app-capable": "yes" },
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#121316" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading the request cookies makes every route render per request. The language itself comes from
  // getLocale(), which server/app.ts fills from the same `ah_locale` cookie, so markup and t() agree.
  await cookies();
  const dir = getDir();
  return (
    <html lang={getLocale()} dir={dir} suppressHydrationWarning style={FONT_VARS} className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANG_FX_SCRIPT }} />
        {/* The language-switch view transition snapshots the new page only once its server-rendered shell is parsed. */}
        <link rel="expect" href="#ah-shell-end" {...{ blocking: "render" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <DirectionProvider direction={dir}>
          {children}
          <span id="ah-shell-end" hidden />
          <Toaster position="top-center" dir={dir} />
        </DirectionProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
