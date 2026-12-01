import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARGENTINA 2027 | Centro de Análisis Electoral",
  description: "Plataforma independiente de análisis electoral e institucional de Argentina."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
