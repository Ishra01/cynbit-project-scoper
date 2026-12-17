import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Project Scoper | Cynbit assessment prototype",
  description: "A guided project intake prototype for cynbit.in",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
