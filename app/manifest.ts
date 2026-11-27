import type { MetadataRoute } from "next";

// PWA: telefonda "Ana ekrana ekle" ile tam ekran uygulama gibi açılır.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "United Kids",
    short_name: "United Kids",
    description: "3–5 yaş için kısa İngilizce ve Fransızca videolar ve sesli arkadaş Pıtır",
    lang: "tr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F4F7FF",
    theme_color: "#1B2B5A",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
