import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gone to be with God — Chizorma Amole (Nee Okereafor)",
  description: "A memorial tribute to Chizorma Amole (Nee Okereafor) — May 8, 1985 – April 28, 2026. Forever in our hearts. Share your memories and tributes.",
  keywords: ["memorial", "tribute", "Chizorma Amole", "Chizorma Amole Nee Okereafor", "remembrance"],
  icons: {
    icon: "/memorial-candle.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
