import type { Metadata, Viewport } from "next";
import { DM_Sans, Italiana, Pacifico } from "next/font/google";
import "./globals.css";

/*
 * FONT PLACEHOLDERS
 * The brand fonts are TAN Mignon Display (display) and Apricots (script).
 * Until the licensed files arrive, these free Google fonts stand in.
 * To swap: drop the .woff2 files into src/app/fonts/ and replace the two
 * loaders below with next/font/local, keeping the same `variable` names:
 *
 *   import localFont from "next/font/local";
 *   const display = localFont({ src: "./fonts/TANMignon-Display.woff2", variable: "--font-display" });
 *   const script  = localFont({ src: "./fonts/Apricots-Regular.woff2",  variable: "--font-script" });
 */
const display = Italiana({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const script = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});

// Small text only (nav, descriptions, buttons) — same body font the brand deck uses.
const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kiss My Body — Scent That Starts Something",
  description:
    "A modern self-care brand redefining body love through sensual, clean, and confidence-boosting essentials.",
};

export const viewport: Viewport = {
  themeColor: "#faf9f4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${script.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
