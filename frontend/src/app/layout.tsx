import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduAdaptive — Apprendre avec plaisir",
  description:
    "Application éducative intelligente et adaptive pour les enfants de la maternelle à la terminale.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        {children}
      </body>
    </html>
  );
}
