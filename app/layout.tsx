import type { Metadata } from "next";
import "./globals.css";
import "./home-hero.css";
import { siteCopy } from "@/content/site-copy";
import { demoMode } from "@/lib/data/public-content";

export const metadata: Metadata = {
  title: siteCopy.title,
  description: siteCopy.description,
  robots: demoMode ? { index: false, follow: false, noarchive: true } : { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
