import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DemoBadge } from "./demo-badge";
import { PwaRegister } from "./pwa-register";
import { LanguageSwitcher } from "./language-switcher";
import { DEMO_VERSION_LABEL } from "@/lib/app-version";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `MYPOOL Quotation · ${DEMO_VERSION_LABEL}`,
  description: "Preventivi professionali per piscine",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1329",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <DemoBadge />
        <PwaRegister locale={locale} />
        <LanguageSwitcher locale={locale} label={locale === "it" ? "Lingua" : locale === "es" ? "Idioma" : "Language"} />
        {children}
        <footer className="site-footer">
          <Link href="/privacy">{t(locale, "privacyLink")}</Link>
        </footer>
      </body>
    </html>
  );
}
