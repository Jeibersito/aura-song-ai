import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AuraSong AI — Plataforma de Creación Musical',
  description: 'Transforma emociones, historias y ocasiones especiales en canciones editables.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}