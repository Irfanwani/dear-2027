import type { Metadata, Viewport } from "next";
import { Caveat, Instrument_Serif, Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

export const dynamic = "force-dynamic";

const display = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const title = "Dear 2027 — Write a letter to 2027, sealed until midnight";
  const description =
    "Write a letter to your future self or someone you love. It stays sealed in a golden envelope and opens at 12:00 AM IST on January 1, 2027. Completely free — share it with a friend to unlock all 5 designer envelopes.";

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: "%s · Dear 2027" },
    description,
    applicationName: "Dear 2027",
    openGraph: {
      type: "website",
      siteName: "Dear 2027",
      title,
      description,
      url: "/",
      images: [
        {
          url: "/api/og",
          width: 1200,
          height: 630,
          alt: "Dear 2027 — Write a letter to 2027. We'll keep it sealed until midnight.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/api/og"],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#05060f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${hand.variable}`}>
      <body className="min-h-screen antialiased">
        <div className="site-bg" aria-hidden="true" />
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
        <Analytics />
      </body>
    </html>
  );
}
