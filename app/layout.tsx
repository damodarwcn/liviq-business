import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LiviqToaster } from "@/components/shared/AlertProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Liviq Business — Discover Verified Local Businesses",
  description: "Discover, review, and book appointments with verified businesses across Nepal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-slate-900 font-sans">
        <LiviqToaster />
        {children}
      </body>
    </html>
  );
}
