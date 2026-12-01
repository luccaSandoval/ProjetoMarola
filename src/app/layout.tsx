import type { Metadata, Viewport } from "next";
import "@fontsource/patrick-hand";
import "@fontsource-variable/manrope";
import { RegistrarSW } from "@/components/pwa/RegistrarSW";
import { SCRIPT_TEMA } from "@/lib/tema";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Marola — qual praia hoje?", template: "%s · Marola" },
  description:
    "Descubra qual praia de Ubatuba está boa hoje para você: mar, água, lotação e estacionamento.",
  applicationName: "Marola",
  appleWebApp: { capable: true, title: "Marola", statusBarStyle: "default" },
  icons: {
    // Ícone da aba: sol sem fundo; o SVG troca a cor do traço conforme o tema (claro/escuro).
    // O favicon.ico de src/app entra sozinho (o Next acrescenta um hash para furar o cache).
    icon: [{ url: "/icone-aba.svg?v=2", type: "image/svg+xml" }],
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
    // suppressHydrationWarning: o data-tema é posto pelo script antes da hidratação.
    <html lang="pt-BR" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <RegistrarSW />
      </body>
    </html>
  );
}
