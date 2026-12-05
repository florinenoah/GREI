import type { Metadata } from "next";
import { StoreProvider } from "@/components/StoreProvider";
import { GlobalOverlays } from "@/components/SiteChrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "GREI — Soins quotidiens pour toutes les peaux",
  description:
    "Des soins quotidiens formulés pour respecter les peaux sensibles, toutes les carnations et toutes les textures de cheveux.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Instrument+Serif&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <StoreProvider>
          {children}
          <GlobalOverlays />
        </StoreProvider>
      </body>
    </html>
  );
}
