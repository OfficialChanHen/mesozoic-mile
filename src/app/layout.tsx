import type { Metadata, Viewport } from "next";
import { National_Park } from "next/font/google";
import type { ReactNode } from "react";
import { site } from "@/data/site";
import "./globals.css";

const sign = National_Park({ subsets: ["latin"], variable: "--font-sign" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: walk the age of dinosaurs`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", images: [{ url: "/share.png", width: 1200, height: 630, alt: "Tyrannosaurus and Triceratops in a faceted 3D forest, with the words Mesozoic Mile" }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6ece9" },
    { media: "(prefers-color-scheme: dark)", color: "#101918" },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sign.variable}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
