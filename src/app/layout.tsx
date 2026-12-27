import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Design system (from Website Wireframes — Landing Desktop 1440).
// Legacy pages keep Hanken Grotesk (display + body point at the same family
// so existing component references keep working); serif (Newsreader) retained
// for case-study/editorial pages.
//
// The redesigned homepage uses its own pairing from the new Figma design:
// Bricolage Grotesque (display) + Instrument Sans (body), exposed as
// --font-bricolage / --font-instrument so the home theme can opt in without
// restyling the rest of the site.

const hankenDisplay = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "400 700",
});

const hankenBody = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  variable: "--font-body",
  display: "swap",
  weight: "400 700",
});

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  variable: "--font-bricolage",
  display: "swap",
  weight: "200 800",
});

const instrument = localFont({
  src: [
    { path: "./fonts/instrument-sans-latin.woff2", style: "normal", weight: "400 700" },
    { path: "./fonts/instrument-sans-latin-italic.woff2", style: "italic", weight: "400 700" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin.woff2", style: "normal", weight: "400 500" },
    { path: "./fonts/newsreader-latin-italic.woff2", style: "italic", weight: "400 500" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NEHA · Perception, Intelligence, Design",
  description:
    "Neha Mayacharya, AI experience, XR, UX, and product designer. Available 2026 · STEM OPT. Work for TD Bank, Harvard MedTech, IFSG, and more.",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Neha Mayacharya",
  jobTitle: "AI Experience and Product Designer",
  description:
    "Designer working across AI experience design, UX research, product systems, spatial computing, and immersive experiences.",
  knowsAbout: ["Artificial intelligence", "UX design", "Product design", "Spatial computing", "XR", "Conversational design"],
  sameAs: [
    "https://www.linkedin.com/in/neha-mayacharya-4b293789/",
    "https://behance.net/nehamayacharya",
  ],
};

import BarbaProvider from "@/components/BarbaProvider";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import { LoadStageProvider } from "@/components/LoadStage";
import { PerceptionProvider } from "@/context/PerceptionContext";
import MotionPrefs from "@/components/MotionPrefs";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${hankenDisplay.variable} ${hankenBody.variable} ${newsreader.variable} ${bricolage.variable} ${instrument.variable} antialiased`}
    >
      <body className="bg-[#F2EEE7] text-[#17161B]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <PerceptionProvider>
          <LoadStageProvider>
            <MotionPrefs>
              <SmoothScroll>
                <BarbaProvider>{children}</BarbaProvider>
              </SmoothScroll>
              <Loader />
            </MotionPrefs>
          </LoadStageProvider>
        </PerceptionProvider>
        {/* Every entrance animation writes an inline opacity:0 on first paint.
            Without JS those never clear, so force everything visible for
            no-JS visitors rather than showing them a blank page. */}
        <noscript>
          <style>{`[style*="opacity:0"],.rise,.rise-scale,.fade{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
