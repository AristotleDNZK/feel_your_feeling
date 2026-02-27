import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "栖心 - The Inner Anchor",
  description: "一款针对现代人精神内耗的身心灵应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
