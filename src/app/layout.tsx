import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mypolyscore.xyz"),
  title: {
    default: "PolyScore — Credit Infrastructure for Prediction Markets",
    template: "%s · PolyScore",
  },
  description:
    "PolyScore turns raw Polymarket trading behavior into a 300–950 reputation score, a risk grade, and a full wallet passport — the underwriting layer for lending, margin, insurance, and copy trading.",
  openGraph: {
    title: "PolyScore — Credit Infrastructure for Prediction Markets",
    description:
      "Financial identity for Polymarket wallets: reputation scores, risk grades, and wallet passports computed from real trading behavior.",
    siteName: "PolyScore",
    url: "https://mypolyscore.xyz",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PolyScore",
  },
  formatDetection: {
    // Wallet addresses and scores are long digit strings — don't let iOS
    // linkify them as phone numbers.
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Locked so the installed app can't drift into a zoomed-in state with no
  // browser chrome to reset it. Every input is 16px+ so this doesn't cost
  // legibility; it trades pinch-zoom for the native-app feel that was asked
  // for specifically.
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0b1120",
  colorScheme: "dark",
  // Lets content extend under the notch/status bar so we can pad it
  // ourselves with env(safe-area-inset-*) instead of leaving a hard edge.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
