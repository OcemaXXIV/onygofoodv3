import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/sarabun/400.css";
import "@fontsource/sarabun/600.css";
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";

export const metadata: Metadata = {
  title: "OnygoFood | Précommandez votre déjeuner",
  description: "Commandez le matin, déjeunez à l'heure. Précommande de repas à Pointe-Noire.",
};

export const viewport: Viewport = { themeColor: "#192346", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh antialiased">
        {children}
        <SiteNav />
      </body>
    </html>
  );
}
