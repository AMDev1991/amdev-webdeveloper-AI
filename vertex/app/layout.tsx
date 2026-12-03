import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "VERTEX | Fullstack .NET + Web + AI",
  description:
    "VERTEX: servicios fullstack, desarrollo web, .NET, automatización, diseño de sistemas, IA verificada, apps escalables, ES/EN, desde Cuba para vender en todo el mundo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body>{children}</body>
    </html>
  );
}
