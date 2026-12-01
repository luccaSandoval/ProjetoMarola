import type { Metadata, Viewport } from "next";
import "@fontsource/patrick-hand";
import "@fontsource-variable/manrope";
import { RegistrarSW } from "@/components/pwa/RegistrarSW";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Marola — qual praia hoje?", template: "%s · Marola" },
  description:
    "Descubra qual praia de Ubatuba está boa hoje para você: mar, água, lotação e estacionamento.",
  applicationName: "Marola",
  appleWebApp: { capable: true, title: "Marola", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icone.svg", type: "image/svg+xml" },
      { url: "/icone-192.png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
