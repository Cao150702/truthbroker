import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TruthBroker — Decentralized Broker Reputation System',
  description: 'An immutable trust layer for intermediaries. Verify broker reputation through blockchain-verified mutual reviews.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface text-white antialiased min-h-screen">{children}</body>
    </html>
  );
}
