import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const appUrl = process.env.APP_URL || "https://wcagbeacon.onrender.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "WCAGBeacon — WCAG 2.2 Accessibility Checker & Multi-Site Monitor",
    template: "%s | WCAGBeacon",
  },
  description:
    "Free WCAG 2.2 accessibility checker powered by axe-core, paired with flat-rate multi-site regression monitoring, white-label agency reports, and a Chrome extension for rendered contrast checks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
