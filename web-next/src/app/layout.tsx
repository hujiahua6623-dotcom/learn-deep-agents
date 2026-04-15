import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "highlight.js/styles/github-dark.min.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "learn-deep-agents · Next 教学站",
  description: "学习 / 源码 / 演练 — Deep Agents 中文主线",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
