import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { ServiceWorkerRegister } from "@/components/push/push-controls";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Suspense } from "react";
import { DeniedToast } from "@/components/common/denied-toast";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_NAME, COLLEGE_NAME } from "@/config/college";
import "./globals.css";
import "./motion.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const TAGLINE = "Every hostel complaint, tracked to resolution";
const DESCRIPTION =
  "Report hostel issues in your own words, in Hindi or English. AI turns them into clear tickets, routes them to the right team and tracks them until they're fixed.";

// Absolute base so link previews (WhatsApp, Slack...) get a full image URL.
const siteUrl =
  process.env.APP_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${APP_NAME} · ${TAGLINE}`, template: `%s · ${APP_NAME}` },
  description: DESCRIPTION,
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  // Setting `icons` here replaces the automatic link to src/app/icon.svg, so the tab icon is listed too.
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/icons/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: `${APP_NAME} · ${COLLEGE_NAME}`,
    title: `${APP_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: `${APP_NAME} — ${TAGLINE}`, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F8FC" }, // theme-ok (browser chrome colour, cannot use CSS vars)
    { media: "(prefers-color-scheme: dark)", color: "#0A111E" }, // theme-ok
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="top-center" richColors />
          <ServiceWorkerRegister />
          <MotionProvider />
          <Suspense fallback={null}><DeniedToast /></Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
