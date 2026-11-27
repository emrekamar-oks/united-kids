import type { Metadata, Viewport } from "next";
// Nunito npm paketinden gelir ve kendi sunucumuzdan sunulur;
// çocuk ekranında üçüncü taraf (Google Fonts) isteği olmaz.
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "./globals.css";
import { ServiceWorkerRegister } from "./sw-register";

export const metadata: Metadata = {
  title: "United Kids",
  description: "3–5 yaş için İngilizce ve Fransızca kısa videolar",
  applicationName: "United Kids",
  // iPhone: ana ekrandan tam ekran açılsın
  appleWebApp: { capable: true, title: "United Kids", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // çentikli ekranlarda tam ekran; boşluklar CSS'te safe-area ile
  themeColor: "#F4F7FF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
