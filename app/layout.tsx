import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trust Layer",
  description: "A code review trust layer with secure authentication.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
