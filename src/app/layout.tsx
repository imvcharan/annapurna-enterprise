import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Annapurna Enterprises",
    template: "%s | Annapurna Enterprises",
  },
  description:
    "Annapurna Enterprises delivers reliable supply, logistics, and CSR support for organizations across India.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
