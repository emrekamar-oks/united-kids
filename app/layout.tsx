import type { Metadata, Viewport } from "next";
// Nunito npm paketinden gelir ve kendi sunucumuzdan sunulur;
// çocuk ekranında üçüncü taraf (Google Fonts) isteği olmaz.
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "United Kids",
  description: "3–4 yaş için İngilizce ve Fransızca kısa videolar",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B2B5A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
