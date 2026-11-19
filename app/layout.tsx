import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import BackToTop from "@/components/BackToTop";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const BASE_URL = "https://freedivingindia.org";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060e1b",
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Freediving Association of India (FAI) | AIDA Courses, Records & Community",
    template: "%s | Freediving Association of India",
  },
  description:
    "Welcome to the Freediving Association of India (FAI). Discover AIDA national records, find certified freediving courses across India, and join our growing community of breath-hold divers.",
  keywords: [
    "freediving India",
    "AIDA freediving certification India",
    "freediving courses India",
    "freediving Andaman",
    "learn freediving Pondicherry",
    "freediving Goa",
    "Indian national freediving records",
    "AIDA vs PADI freediving",
    "scuba to freediving transition",
    "freediving instructor India",
    "breath hold training India",
    "how to become a freediver India",
  ],
  authors: [{ name: "Freediving Association of India" }],
  creator: "Freediving Association of India",
  openGraph: {
    title: "Freediving Association of India | FAI",
    description:
      "India's national body for freediving — AIDA affiliated, Est. 2026. National records, certified instructors, events, and community.",
    siteName: "Freediving Association of India",
    url: BASE_URL,
    type: "website",
    locale: "en_IN",
    images: [{ url: `${BASE_URL}/og-default.png`, width: 1200, height: 630, alt: "Freediving Association of India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Freediving Association of India | FAI",
    description:
      "India's national body for freediving — AIDA affiliated, Est. 2026.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: BASE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} dark`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className="bg-background text-on-surface antialiased">
        <AuthProvider>
          <Navbar />
          {children}
          <BackToTop />
        </AuthProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
