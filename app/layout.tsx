import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

// § 5.2 Typography — loaded via next/font, font-display: swap
// Only preload the weights actually used in the app
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  // Weights used: 400 (body), 500 (medium), 600 (semibold)
  weight: ["400", "500", "600"],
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
      className={`${inter.variable} ${spaceGrotesk.variable}`}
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
