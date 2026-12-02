import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elecciones Argentina 2027 | Plataforma electoral",
  description: "Explorá qué se vota en Argentina en 2027, simulá escenarios y consultá resultados históricos.",
  applicationName: "Elecciones Argentina 2027",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], shortcut: ["/icon.svg"], apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }] }
};

export const viewport: Viewport = { themeColor: "#102f46" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
