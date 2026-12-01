import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Elecciones Argentina 2027",
    short_name: "Argentina 2027",
    description: "Plataforma independiente de análisis electoral e institucional de Argentina.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#75bce8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
  };
}
