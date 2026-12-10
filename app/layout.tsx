import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { coupleNames, invitation } from "../invitation";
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

const vercelHost = process.env.VERCEL_ENV === "preview"
  ? process.env.VERCEL_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const metadataBase = new URL(process.env.INVITATION_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"));
const title = `${invitation.title} | ${coupleNames}`;
const description = `Join ${coupleNames} for their ${invitation.ceremony.label}.`;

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
    <html lang="en" className={displayFont.variable}>
      <body>{children}</body>
    </html>
  );
}
