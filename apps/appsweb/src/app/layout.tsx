import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aura Song AI — Music Studio",
  description: "Genera pistas musicales con inteligencia artificial desde un estudio moderno en la nube.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}