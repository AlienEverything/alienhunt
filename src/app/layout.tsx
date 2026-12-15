import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { Toaster } from "@/components/ui/sonner";
import { getDir, getLocale, t } from "@/i18n";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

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
    <html lang={getLocale()} dir={dir} suppressHydrationWarning className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <DirectionProvider direction={dir}>
          {children}
          <Toaster position="top-center" dir={dir} />
        </DirectionProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
