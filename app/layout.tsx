import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Inter, Orbitron, Pacifico } from "next/font/google";
import "./globals.css";
import { PublicGalleryProviders } from "@/components/providers/PublicGalleryProviders";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { themeInitScript } from "@/lib/theme/initScript";
import { generateThemesCss } from "@/lib/theme/generateThemeCss";
import { DEFAULT_THEME_ID } from "@/lib/theme/themes";
import "@/collaborator/lily/tokens.css";
import "@/collaborator/lily/lc-collaborator-card.css";

const themesCss = generateThemesCss();

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap"
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
  display: "swap"
});

export const metadata: Metadata = {
  title: "NIKARI | Plataforma de Fotografia",
  description: "Galeria premium de fotografia para eventos, cosplay e ensaios."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      data-theme={DEFAULT_THEME_ID}
      className={`${inter.variable} ${orbitron.variable} ${pacifico.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style id="nikari-theme-vars" dangerouslySetInnerHTML={{ __html: themesCss }} />
      </head>
      <body className="font-sans antialiased">
        <Script
          id="nikari-theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
        <PublicGalleryProviders>
          <SiteChrome>{children}</SiteChrome>
        </PublicGalleryProviders>
      </body>
    </html>
  );
}
