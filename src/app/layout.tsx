import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Barbearia Premium',
  description: 'Agende seu horário na melhor barbearia da cidade.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="container">
          <header className="header">
            <Link href="/" className="logo">
              Barbearia <span className="gold-text">Premium</span>
            </Link>
            <nav className="nav-links">
              <Link href="/">Agendar</Link>
              <Link href="/admin">Painel Administrativo</Link>
            </nav>
          </header>
          <main>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
