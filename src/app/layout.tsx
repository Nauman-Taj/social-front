import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Ripple — Share what moves you",
    template: "%s · Ripple",
  },
  description:
    "Ripple is a calm social feed for sharing photos, ideas and everyday moments.",
};

export const viewport: Viewport = {
  themeColor: "#01796F",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} h-full`}
    >
      <body className="min-h-dvh bg-app text-ink antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
