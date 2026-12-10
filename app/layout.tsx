import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ceremonyDate, fullCoupleNames, pageTitle, siteOrigin } from "../invitation";
import "@fontsource-variable/inter";
import "@fontsource/noto-naskh-arabic/arabic-500.css";
import "./globals.css";

const displayFont = localFont({
  src: [
    { path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--card-display-font",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// The page, canonical and preview addresses all use the single domain set in invitation.ts.
const metadataBase = new URL(siteOrigin() ?? "http://localhost:3000");
const title = pageTitle;
const description = `Join us for the Nikkah of ${fullCoupleNames} on ${ceremonyDate?.full ?? "the confirmed date"}.`;

const scriptFont = localFont({
  src: [{ path: "../node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--card-script-font",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const viewport: Viewport = { themeColor: "#fcf5e9", viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase,
  title,
  description,
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    title,
    description,
    siteName: "Nikkah Invitation",
    type: "website",
    locale: "en_PK",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: "/opengraph-image", alt: title }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${scriptFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
