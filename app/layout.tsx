import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elecciones Argentina 2027 | Centro de Análisis Electoral",
  description: "Plataforma independiente de análisis electoral e institucional de Argentina.",
  applicationName: "Elecciones Argentina 2027",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" }
};

export const viewport: Viewport = { themeColor: "#8bd3f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
