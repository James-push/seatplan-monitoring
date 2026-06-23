import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: { default: "Seatplan Monitoring", template: "%s | Seatplan" },
  description: "Internal office seat assignment and monitoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans"><AppShell>{children}</AppShell></body>
    </html>
  );
}
