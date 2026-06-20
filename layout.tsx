import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Routine Pro",
  description: "A focused daily operating system for developers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
