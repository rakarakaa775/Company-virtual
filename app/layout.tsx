import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vendrith AI",
  description: "Private AI headquarters and virtual organization workspace.",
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
