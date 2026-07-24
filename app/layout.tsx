import type { Metadata } from "next";
import localFont from "next/font/local";
import { Space_Grotesk } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

// § 5.2 Typography — loaded via next/font, font-display: swap
// Google Sans is self-hosted (next/font/google does not yet catalog plain
// "Google Sans", only "Google Sans Code"). Woff2 files are the Latin subset
// served by fonts.gstatic.com v70, OFL-licensed (Apache 2.0 variant — same
// permissive redistribution terms as other Google Fonts).
const googleSans = localFont({
  src: [
    { path: "../public/fonts/google-sans-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/google-sans-500.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/google-sans-600.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/google-sans-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-google-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
  // Weights used: 500 (medium), 600 (semibold), 700 (bold headings)
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Waypoint — Collaborative Trip Planner",
    template: "%s | Waypoint",
  },
  description:
    "Plan trips together on a visual, drag-and-drop day-by-day timeline. Co-edit itineraries in real time with animated map routes and live budget tracking.",
  keywords: ["trip planner", "travel", "collaborative", "itinerary", "map"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://get-waypoint.vercel.app",
    title: "Waypoint — Collaborative Trip Planner",
    description:
      "Plan trips together on a visual, drag-and-drop day-by-day timeline. Co-edit itineraries in real time.",
    siteName: "Waypoint",
  },
  twitter: {
    card: "summary_large_image",
    title: "Waypoint — Collaborative Trip Planner",
    description:
      "Plan trips together on a visual, drag-and-drop day-by-day timeline.",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://get-waypoint.vercel.app"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // suppressHydrationWarning prevents next-themes from causing
      // a hydration mismatch when toggling the 'dark' class on <html>
      suppressHydrationWarning
      className={`${googleSans.variable} ${spaceGrotesk.variable}`}
    >
      <body>
        <ThemeProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
