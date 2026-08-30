import "./globals.css";
import "./mobile-portrait.css";
import { Inter, Outfit, Caveat } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getServerThemeMode } from "@/lib/theme-preference";
import { ThemeInitScript } from "@/components/theme-init-script";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sky-interactive.in"),
  title: {
    default: "Akash Interactive - Creative Developer Portfolio",
    template: "%s | Akash Interactive",
  },
  description: "A professional MDX and JSON powered game development portfolio, studio, and asset marketplace specializing in HTML5 games, PixiJS, and creative frontend engineering.",
  keywords: ["HTML5 Games", "PixiJS", "React", "Next.js", "Creative Developer", "Game Development", "WebGL"],
  authors: [{ name: "Akash Interactive" }],
  creator: "Akash Interactive",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://sky-interactive.in",
    title: "Akash Interactive - Creative Developer Portfolio",
    description: "Cinematic game development portfolio and digital asset marketplace.",
    siteName: "Akash Interactive",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Akash Interactive Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Akash Interactive - Creative Developer Portfolio",
    description: "Cinematic game development portfolio and digital asset marketplace.",
    images: ["/og-image.png"],
    creator: "@sky_interactive",
  },
  robots: {
    index: true,
    follow: true,
  },
};


import { Providers } from "@/components/providers";
import { ChatWidgetWrapper } from "@/components/ChatWidgetWrapper";
import { Analytics } from "@vercel/analytics/next";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const serverMode = await getServerThemeMode("dark");

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} ${caveat.variable}`}
      data-mode={serverMode}
      style={{ colorScheme: serverMode }}
    >
      <body className="antialiased font-sans">
        <ThemeInitScript />
        <Providers>
          {children}
          <ChatWidgetWrapper />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
