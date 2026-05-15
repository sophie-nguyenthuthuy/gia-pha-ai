import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gia Phả AI',
  description: 'Số hoá gia phả dòng họ Việt Nam — Hán–Nôm OCR + AI matching',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-paper text-ink antialiased">{children}</body>
    </html>
  );
}
